import type { MonitorEvent } from '../types';

/** 在 request integration patch fetch 之前捕获原生实现，避免上报请求被二次拦截 */
const nativeFetch =
  typeof globalThis.fetch === 'function'
    ? globalThis.fetch.bind(globalThis)
    : undefined;

export async function sendEvents(endpoint: string, events: MonitorEvent[]): Promise<boolean> {
  const body = JSON.stringify({ events });

  try {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) {
        return true;
      }
    }

    if (!nativeFetch) return false;

    const res = await nativeFetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });

    return res.ok;
  } catch {
    return false;
  }
}
