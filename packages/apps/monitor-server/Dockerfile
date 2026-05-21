FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@10.28.2 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/apps/monitor-server/package.json packages/apps/monitor-server/

RUN pnpm install --frozen-lockfile --filter @monitor/server

COPY packages/apps/monitor-server packages/apps/monitor-server

RUN pnpm --filter @monitor/server build
RUN pnpm --filter @monitor/server deploy --prod /prod/server

FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /prod/server .

EXPOSE 3000

CMD ["node", "dist/main.js"]
