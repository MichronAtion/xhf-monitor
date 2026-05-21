# 服务监控 Monorepo — 项目上下文

> 供 AI 协作与新人 onboarding。SDK 细节见 [`packages/monitor-sdk/docs/PROJECT_CONTEXT.md`](../packages/monitor-sdk/docs/PROJECT_CONTEXT.md)。

## 结构

```
服务监控/
├── packages/
│   ├── monitor-sdk/      @monitor/sdk  前端采集 SDK（Rollup）
│   ├── components/       @monitor/components
│   ├── utils/            @monitor/utils
│   └── apps/
│       └── monitor-web/  React 监控管理端（Vite）
├── pnpm-workspace.yaml
└── package.json          scripts.build:sdk
```

## 技术栈

- **Monorepo**：pnpm workspace
- **管理端**：React 19、Vite 8、Ant Design 6、React Router、Zustand、MSW
- **SDK**：TypeScript、Rollup、参考 Sentry 的 Integration 架构、rrweb（可选录屏）

## 业务域（monitor-web 路由）

- 仪表盘、告警中心
- 前端错误上报（JS / 资源 / Promise）
- 性能监控（卡顿、加载耗时、性能指标）

后端 API 多数为 **MSW mock**，与 `@monitor/sdk` 的 `endpoint` 上报尚未打通。

## 最近工作（2026-05-18）

1. 新增 `@monitor/sdk` 子包，Rollup 构建
2. 按 Sentry 模式实现：错误、请求、性能、白屏、面包屑、录屏、自定义上报、多端适配
3. 补充 SDK README、架构文档、PROJECT_CONTEXT

## 构建

```bash
pnpm install
pnpm build:sdk
pnpm --filter monitor-web dev
```
