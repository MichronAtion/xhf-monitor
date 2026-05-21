import type { IntegrationClient } from '../core/integration-client';
import type { Integration } from '../core/integration';
import type { RequestOptions } from '../types';
import { shouldDenyUrl } from '../utils/url';

export function createRequestIntegration(options: RequestOptions = {}): Integration {
  const slowThreshold = options.slowThreshold ?? 3000;
  const denyUrls = options.denyUrls ?? [];

  return {
    name: 'Request',
    setup(client) {
      const platform = client.getPlatform();

      if (platform === 'web') {
        patchFetch(client, slowThreshold, denyUrls, options.captureBodies);
        patchXHR(client, slowThreshold, denyUrls);
        return;
      }

      patchMiniProgramRequest(client, slowThreshold, denyUrls, platform);
    },
  };
}

function reportRequest(
  client: IntegrationClient,
  data: {
    url: string;
    method: string;
    status?: number;
    duration: number;
    failed?: boolean;
    errorMessage?: string;
  },
  slowThreshold: number,
): void {
  const level = data.failed ? 'error' : data.duration >= slowThreshold ? 'warning' : 'info';
  client.captureEvent({
    type: 'request',
    level,
    message: data.failed
      ? `Request failed: ${data.method} ${data.url}`
      : `Request: ${data.method} ${data.url}`,
    extra: { ...data, slow: data.duration >= slowThreshold },
  });
  client.addBreadcrumb({
    type: 'http',
    category: 'fetch',
    message: `${data.method} ${data.url}`,
    level,
    data: data as unknown as Record<string, unknown>,
  });
}

function patchFetch(
  client: IntegrationClient,
  slowThreshold: number,
  denyUrls: (string | RegExp)[],
  captureBodies?: boolean,
): void {
  if (typeof window === 'undefined' || !window.fetch) return;
  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (shouldDenyUrl(url, denyUrls)) {
      return original(input, init);
    }
    const method = init?.method ?? 'GET';
    const start = Date.now();
    try {
      const res = await original(input, init);
      reportRequest(client, {
        url,
        method,
        status: res.status,
        duration: Date.now() - start,
        ...(captureBodies ? {} : {}),
      }, slowThreshold);
      return res;
    } catch (err) {
      reportRequest(
        client,
        {
          url,
          method,
          duration: Date.now() - start,
          failed: true,
          errorMessage: err instanceof Error ? err.message : String(err),
        },
        slowThreshold,
      );
      throw err;
    }
  };
}

type XhrMonitorMeta = { method: string; url: string; start: number };
type XhrWithMonitor = XMLHttpRequest & { __monitor?: XhrMonitorMeta };

function patchXHR(
  client: IntegrationClient,
  slowThreshold: number,
  denyUrls: (string | RegExp)[],
): void {
  if (typeof XMLHttpRequest === 'undefined') return;
  const proto = XMLHttpRequest.prototype;
  const originalOpen = proto.open;
  const originalSend = proto.send;

  const patchedOpen = function (
    this: XhrWithMonitor,
    ...args: Parameters<XMLHttpRequest['open']>
  ) {
    const method = String(args[0]);
    const url = String(args[1]);
    this.__monitor = { method, url, start: 0 };
    return originalOpen.apply(this, args);
  } as typeof proto.open;
  proto.open = patchedOpen;

  proto.send = function (this: XhrWithMonitor, ...args: Parameters<XMLHttpRequest['send']>) {
    const meta = this.__monitor;
    if (meta && !shouldDenyUrl(meta.url, denyUrls)) {
      meta.start = Date.now();
      this.addEventListener('loadend', () => {
        reportRequest(
          client,
          {
            url: meta.url,
            method: meta.method,
            status: this.status,
            duration: Date.now() - meta.start,
            failed: this.status === 0 || this.status >= 400,
          },
          slowThreshold,
        );
      });
    }
    return originalSend.apply(this, args);
  };
}

type MiniProgramRequestAPI = {
  request: (options: Record<string, unknown>) => void;
};

function patchMiniProgramRequest(
  client: IntegrationClient,
  slowThreshold: number,
  denyUrls: (string | RegExp)[],
  platform: string,
): void {
  const api: MiniProgramRequestAPI | undefined =
    platform === 'uni_app'
      ? (globalThis as { uni?: MiniProgramRequestAPI }).uni
      : (globalThis as { wx?: MiniProgramRequestAPI }).wx;
  if (!api?.request) return;

  const original = api.request.bind(api);
  api.request = (opts: Record<string, unknown>) => {
    const url = String(opts.url ?? '');
    if (shouldDenyUrl(url, denyUrls)) {
      return original(opts);
    }
    const method = String(opts.method ?? 'GET');
    const start = Date.now();
    const origFail = opts.fail as ((err: unknown) => void) | undefined;
    const origSuccess = opts.success as ((res: { statusCode?: number }) => void) | undefined;

    opts.fail = (err: unknown) => {
      reportRequest(
        client,
        { url, method, duration: Date.now() - start, failed: true, errorMessage: String(err) },
        slowThreshold,
      );
      origFail?.(err);
    };
    opts.success = (res: { statusCode?: number }) => {
      reportRequest(
        client,
        { url, method, status: res.statusCode, duration: Date.now() - start },
        slowThreshold,
      );
      origSuccess?.(res);
    };
    return original(opts);
  };
}
