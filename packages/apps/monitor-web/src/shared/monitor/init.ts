import { init } from '@monitor/sdk';

let initialized = false;

export function initMonitor() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  init({
    appId: import.meta.env.VITE_MONITOR_APP_ID ?? 'monitor-web',
    endpoint: import.meta.env.VITE_MONITOR_ENDPOINT ?? '/api/events',
    env: import.meta.env.MODE,
    request: {
      denyUrls: [/\/api\/events/, /\/api\/stats/, /\/api\/alerts/],
    },
    // 管理端会播放 rrweb 回放（sandbox iframe），开启录制会导致 hook 注入报错
    replay: { enabled: false },
  });
}
