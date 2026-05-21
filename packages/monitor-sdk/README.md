# @monitor/sdk

服务监控前端 SDK，架构参考 [Sentry](https://docs.sentry.io/) 的 **Client + Scope + Integration + Transport** 分层，支持 Web / 微信小程序 / UniApp。

## 功能一览

| 功能 | Integration | 说明 |
|------|-------------|------|
| 错误捕获 | `GlobalError` | `error` / `unhandledrejection` / `wx.onError` / `uni.onError` |
| 请求监控 | `Request` | 拦截 `fetch`、XHR、`wx.request`、`uni.request` |
| 性能监控 | `Performance` | Navigation Timing、慢资源、LCP/CLS（Web Vitals） |
| 白屏检测 | `BlankScreen` | 加载后检测可见 DOM 节点数 |
| 用户行为回溯 | `Breadcrumb` | 点击、路由、console、HTTP 面包屑 |
| 录屏回放 | `Replay` | 基于 [rrweb](https://github.com/rrweb-io/rrweb)（可选依赖） |
| 自定义上报 | `captureEvent` / `captureMessage` | 任意业务事件 |
| 多平台 | `PlatformAdapter` | `web` / `mini_program` / `uni_app` / `auto` |

## 安装

### 从 npm（发布后）

```bash
pnpm add @monitor/sdk
# 启用录屏回放时需额外安装
pnpm add rrweb
```

### 从 GitHub monorepo 子目录安装（本地联调）

仓库地址：`https://github.com/MichronAtion/xhf-monitor`

在**其它项目**根目录执行（将 `master` 换成你的分支名或 tag）：

```bash
# pnpm（推荐）
pnpm add @monitor/sdk@git+https://github.com/MichronAtion/xhf-monitor.git#master:packages/monitor-sdk

# npm
npm install @monitor/sdk@git+https://github.com/MichronAtion/xhf-monitor.git#master:packages/monitor-sdk

# yarn
yarn add @monitor/sdk@git+https://github.com/MichronAtion/xhf-monitor.git#master:packages/monitor-sdk
```

或在 `package.json` 中写：

```json
{
  "dependencies": {
    "@monitor/sdk": "git+https://github.com/MichronAtion/xhf-monitor.git#master:packages/monitor-sdk"
  }
}
```

安装时会自动执行 `prepare` 构建 `dist/`。若启用录屏，还需：

```bash
pnpm add rrweb
```

**私有仓库**请改用 SSH：

```bash
pnpm add @monitor/sdk@git+ssh://git@github.com/MichronAtion/xhf-monitor.git#master:packages/monitor-sdk
```

## 快速开始（Web）

```ts
import { init, captureException, captureEvent } from '@monitor/sdk';

init({
  endpoint: 'https://api.example.com/monitor/ingest',
  appId: 'monitor-web',
  env: 'production',
  release: '1.0.0',
  platform: 'auto',
  sampleRate: 1,
  performance: { webVitals: true, slowResourceThreshold: 1000 },
  blankScreen: { delay: 3000, minVisibleNodes: 1 },
  replay: { enabled: true, maskAllInputs: true },
});

// 手动上报
captureException(new Error('checkout failed'));
captureEvent({
  type: 'custom',
  level: 'info',
  message: 'order_submitted',
  extra: { orderId: '123' },
});
```

## 微信小程序

```ts
import { init } from '@monitor/sdk';

init({
  endpoint: 'https://api.example.com/monitor/ingest',
  appId: 'mini-shop',
  platform: 'mini_program',
});
```

## UniApp

```ts
import { init } from '@monitor/sdk';

init({
  endpoint: 'https://api.example.com/monitor/ingest',
  appId: 'uni-mall',
  platform: 'uni_app',
});
```

## 构建

```bash
pnpm --filter @monitor/sdk build
```

## 文档

- [架构设计](./docs/ARCHITECTURE.md)
- [项目上下文（AI / 协作速览）](./docs/PROJECT_CONTEXT.md)
