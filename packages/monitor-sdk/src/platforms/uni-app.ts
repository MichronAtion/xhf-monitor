import type {
  PlatformAdapter,
  PlatformErrorHandler,
  PlatformUnhandledRejectionHandler,
} from './types';

type UniHandler = (err: string) => void;

const state: { errorHandler?: UniHandler } = {};

function getUni(): UniMonitorAPI | undefined {
  return (globalThis as { uni?: UniMonitorAPI }).uni;
}

export const uniAppAdapter: PlatformAdapter = {
  platform: 'uni_app',

  getCurrentUrl() {
    try {
      const pages = getCurrentPages?.();
      const page = pages?.[pages.length - 1];
      return page?.route ? `/${page.route}` : undefined;
    } catch {
      return undefined;
    }
  },

  onError(handler: PlatformErrorHandler) {
    const uniApi = getUni();
    if (!uniApi) return;
    const h: UniHandler = (err) => handler(err);
    state.errorHandler = h;
    uniApi.onError(h);
  },

  offError() {
    const uniApi = getUni();
    if (uniApi && state.errorHandler) {
      uniApi.offError?.(state.errorHandler);
      state.errorHandler = undefined;
    }
  },

  onUnhandledRejection(handler: PlatformUnhandledRejectionHandler) {
    const uniApi = getUni();
    if (!uniApi?.onUnhandledRejection) return;
    uniApi.onUnhandledRejection((res) => handler(res.reason));
  },

  offUnhandledRejection() {
    // uni 部分版本无 off API
  },

  wrapRequest<T extends (...args: unknown[]) => unknown>(fn: T): T {
    return ((options: Record<string, unknown>) => {
      const start = Date.now();
      const originalFail = options.fail as ((err: unknown) => void) | undefined;
      const originalSuccess = options.success as ((res: unknown) => void) | undefined;
      options.fail = (err: unknown) => {
        (options as Record<string, unknown>).__monitorDuration = Date.now() - start;
        (options as Record<string, unknown>).__monitorFailed = true;
        originalFail?.(err);
      };
      options.success = (res: unknown) => {
        (options as Record<string, unknown>).__monitorDuration = Date.now() - start;
        originalSuccess?.(res);
      };
      return fn(options);
    }) as T;
  },

  getPerformanceTiming() {
    const uniApi = getUni();
    const info = uniApi?.getSystemInfoSync?.();
    return info as Record<string, number> | undefined;
  },

  countVisibleNodes() {
    return 1;
  },
};
