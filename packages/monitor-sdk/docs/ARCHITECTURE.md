# @monitor/sdk 架构设计

> 参考 Sentry 前端 SDK 的分层与扩展模式，在 monorepo 内实现可插拔监控能力。

## 1. 总体分层

```mermaid
flowchart TB
  subgraph App["业务应用"]
    A[init / capture* API]
  end

  subgraph SDK["@monitor/sdk"]
    H[Hub 语义: getClient 单例]
    C[MonitorClient]
    S[Scope: user / tags / breadcrumbs]
    I[Integrations]
    P[PlatformAdapter]
    T[Transport]
  end

  subgraph Server["监控后端"]
    API["POST /monitor/ingest"]
  end

  A --> H --> C
  C --> S
  C --> I
  I --> P
  C --> T
  T --> API
```

| 层级 | 职责 | Sentry 对应 |
|------|------|-------------|
| **API** | `init`, `captureException`, `captureEvent` | `@sentry/browser` 顶层 API |
| **Client** | 事件组装、采样、队列、调度 Integration | `Client` |
| **Scope** | 用户、标签、面包屑上下文 | `Scope` |
| **Integration** | 单一能力模块，`setup` / `teardown` | `Integration` interface |
| **PlatformAdapter** | 屏蔽 Web / 小程序 / UniApp 差异 | 多端 SDK 抽象 |
| **Transport** | `sendBeacon` + `fetch` 上报 | `Transport` |

## 2. 事件模型

统一 `MonitorEvent` 结构，便于后端入库与告警规则配置：

```ts
interface MonitorEvent {
  eventId: string;
  type: 'error' | 'request' | 'performance' | 'blank_screen' | 'breadcrumb' | 'replay' | 'custom';
  level: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
  message: string;
  platform: 'web' | 'mini_program' | 'uni_app';
  breadcrumbs: Breadcrumb[];  // 行为回溯
  tags: Record<string, string>;
  extra: Record<string, unknown>;
  user?: UserContext;
  // ...
}
```

错误类事件会自动附带当前 Scope 中的 **breadcrumbs**，实现「出错前用户做了什么」的回溯（类似 Sentry Issue 详情中的 Breadcrumbs 面板）。

## 3. Integrations 设计

每个 Integration 实现：

```ts
interface Integration {
  name: string;
  setup(client: MonitorClient): void;
  teardown?(client: MonitorClient): void;
}
```

### 默认 Integrations（`defaultIntegrations: true`）

| name | 文件 | 能力 |
|------|------|------|
| GlobalError | `global-error.ts` | 全局错误 / Promise 拒绝 |
| Request | `request.ts` | 网络请求耗时、失败、慢请求 |
| Performance | `performance.ts` | 导航耗时、慢资源、LCP/CLS |
| Breadcrumb | `breadcrumb.ts` | 点击、路由、console |
| BlankScreen | `blank-screen.ts` | 白屏检测 |
| Replay | `replay.ts` | rrweb 录屏（需 `replay.enabled` + 安装 `rrweb`） |

可通过 `integrations: [...]` 追加自定义 Integration，或在配置项中关闭子能力（如 `blankScreen: { enabled: false }`）。

## 4. 多平台适配

`PlatformAdapter` 抽象各端差异：

```
platforms/
  web.ts           → window、fetch、Performance API、DOM 白屏
  mini-program.ts  → wx.onError、wx.request
  uni-app.ts       → uni.onError、uni.request
  index.ts         → detectPlatform() / getPlatformAdapter()
```

`platform: 'auto'` 时检测顺序：**uni → wx → web**。

## 5. 录屏回放

- 使用 **rrweb** `record()` 采集 DOM 变更事件流
- 按 `flushInterval` 分片上报 `type: 'replay'` 事件
- `maskAllInputs: true` 默认脱敏输入框
- rrweb 为 **optional peerDependency**，不启用录屏时不打入业务包

回放播放需在监控后台集成 rrweb `Replayer`（本 SDK 只负责采集与上报）。

## 6. 目录结构

```
packages/monitor-sdk/src/
  core/           client, scope, integration 接口
  types/          事件与配置类型
  transport/      上报通道
  integrations/   各监控能力模块
  platforms/      Web / 小程序 / UniApp 适配
  utils/          工具函数
  index.ts        对外 API
```

## 7. 与 monitor-web 的关系

- **monitor-web**：React 管理端，展示告警、错误列表、性能指标等（当前使用 MSW mock）
- **@monitor/sdk**：嵌入业务前端的采集端，上报至 `endpoint` 配置的 ingest API
- 后续可在 `monitor-web` 中接入 `workspace:^` 依赖做 dogfooding

## 8. 扩展建议

1. **Source Map**：服务端解析 stack，参考 Sentry Release + Debug Files
2. **采样**：已支持 `sampleRate`，可按 event type 细分
3. **离线队列**：小程序弱网场景可接入本地 storage 重试
4. **Session**：增加 `sessionId` 关联同一会话内的 error + replay + breadcrumbs
