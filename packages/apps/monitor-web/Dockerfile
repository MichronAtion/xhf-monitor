FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@10.28.2 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/components/package.json packages/components/
COPY packages/utils/package.json packages/utils/
COPY packages/monitor-sdk/package.json packages/monitor-sdk/
COPY packages/apps/monitor-web/package.json packages/apps/monitor-web/

RUN pnpm install --frozen-lockfile --filter monitor-web...

COPY packages/components packages/components
COPY packages/utils packages/utils
COPY packages/monitor-sdk packages/monitor-sdk
COPY packages/apps/monitor-web packages/apps/monitor-web

ARG VITE_API_BASE=/api
ARG VITE_MONITOR_ENDPOINT=/api/events
ARG VITE_MONITOR_APP_ID=monitor-web
ARG VITE_ENABLE_MOCKING=false

ENV VITE_API_BASE=$VITE_API_BASE
ENV VITE_MONITOR_ENDPOINT=$VITE_MONITOR_ENDPOINT
ENV VITE_MONITOR_APP_ID=$VITE_MONITOR_APP_ID
ENV VITE_ENABLE_MOCKING=$VITE_ENABLE_MOCKING

RUN pnpm --filter monitor-web exec vite build

FROM nginx:1.27-alpine AS runner

COPY packages/apps/monitor-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/packages/apps/monitor-web/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
