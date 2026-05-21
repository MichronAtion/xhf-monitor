# 项目上下文速览（供 AI / 新成员快速上手）

> 更新日期：2026-05-18  
> 仓库：`d:\练习项目\服务监控`（pnpm monorepo）

---

## 1. 仓库概览

| 包名 | 路径 | 说明 |
|------|------|------|
| 根 workspace | `/` | pnpm workspace，`pnpm build:sdk` |
| `monitor-web` | `packages/apps/monitor-web` | React + Vite 监控管理端 |
| `@monitor/components` | `packages/components` | 共享组件（待完善） |
| `@monitor/utils` | `packages/utils` | 共享工具（待完善） |
| **`@monitor/sdk`** | **`packages/monitor-sdk`** | **前端监控 SDK，Rollup 打包** |

`pnpm-workspace.yaml`：

```yaml
packages:
  - 'packages/*'
  - 'packages/apps/*'
```

---

## 2. 技术栈

| 类别 | 选型 |
|------|------|
| 包管理 | pnpm 10 + workspace |
| SDK 语言 | TypeScript 6 |
| SDK 构建 | Rollup 4（ESM + CJS + `.d.ts`） |
| Web 应用 | React 19 + Vite 8 + Ant Design 6 |
| 录屏 | rrweb 2（optional peerDependency） |
| Mock | MSW 2（monitor-web 开发） |
| 架构参考 | Sentry（Client / Scope / Integration / Transport） |

---

## 3. @monitor/sdk 已实现能力

| 需求 | 状态 | 实现位置 |
|------|------|----------|
| 错误捕获 | ✅ | `integrations/global-error.ts` + `PlatformAdapter.onError` |
| 请求监控 | ✅ | `integrations/request.ts`（fetch/XHR/wx/uni） |
| 性能监控 | ✅ | `integrations/performance.ts`（Navigation、慢资源、LCP/CLS） |
| 白屏检测 | ✅ | `integrations/blank-screen.ts` |
| 用户行为回溯 | ✅ | `integrations/breadcrumb.ts` + `Scope` 面包屑 |
| 录屏回放 | ✅ | `integrations/replay.ts`（需 `rrweb` + `replay.enabled`） |
| 自定义上报 | ✅ | `captureEvent` / `captureMessage` |
| 多平台 | ✅ | `platforms/web.ts` / `mini-program.ts` / `uni-app.ts` |

---

## 4. 核心 API（对外）

```ts
init(config: MonitorSDKConfig): MonitorClient
getClient(): MonitorClient | null
captureException(error, context?)
captureMessage(message, level?)
captureEvent({ type, level, message, extra? })
addBreadcrumb(crumb)
flush() / close()
```

---

## 5. 工作记录（Changelog）

### 2026-05-18 — 初始化 monitor-sdk

- 新增 `packages/monitor-sdk`，Rollup 输出 `dist/index.js | index.cjs | index.d.ts`
- 基础能力：`MonitorClient`、错误自动捕获、`sendBeacon` 上报

### 2026-05-18 — Sentry 式重构 + 全量监控能力

- **架构重构**：拆分为 `core/`、`integrations/`、`platforms/`、`transport/`、`types/`
- **Integration 机制**：`setup` / `teardown`，默认集成可配置
- **Scope**：用户、标签、面包屑（行为回溯附着到每个事件）
- **平台适配**：Web / 微信小程序 / UniApp 自动检测
- **录屏**：rrweb 动态 import，optional peer
- **文档**：`README.md`、`docs/ARCHITECTURE.md`、本文档

### 待办 / 已知限制

- [ ] 后端 ingest API 尚未实现（monitor-web 仍为 MSW mock）
- [ ] Source Map 栈解析未做
- [ ] 小程序 / UniApp 白屏检测为简化实现（`countVisibleNodes` 返回占位）
- [ ] `Breadcrumb` 的 `history` patch 未实现 `teardown` 还原
- [ ] monitor-web 尚未接入 `@monitor/sdk` dogfooding

---

## 6. 常用命令

```bash
# 安装依赖
pnpm install

# 构建 SDK
pnpm build:sdk
# 或
pnpm --filter @monitor/sdk build

# 开发 SDK（watch）
pnpm --filter @monitor/sdk dev

# 启动管理端
pnpm --filter monitor-web dev
```

---

## 7. 下次提问时可附带的上下文

复制以下摘要即可让 AI 快速进入状态：

```
Monorepo 服务监控项目，pnpm workspace。
- monitor-web: React+Vite 管理端，菜单含前端错误上报、性能监控等页面（多为 mock）。
- @monitor/sdk: packages/monitor-sdk，Sentry 风格架构，Rollup 打包。
  功能：错误、请求、性能、白屏、面包屑、rrweb 录屏、自定义上报、Web/小程序/UniApp。
  详见 packages/monitor-sdk/docs/PROJECT_CONTEXT.md
```

---

## 8. 关键文件索引

| 文件 | 说明 |
|------|------|
| `src/core/client.ts` | 核心客户端 |
| `src/core/scope.ts` | 面包屑 / 用户 / 标签 |
| `src/integrations/default.ts` | 默认 Integration 列表 |
| `src/platforms/index.ts` | 平台检测与适配器 |
| `rollup.config.mjs` | 构建配置（rrweb external） |
| `docs/ARCHITECTURE.md` | 架构详述 |
