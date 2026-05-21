import type {
  PlatformAdapter,
  PlatformErrorHandler,
  PlatformUnhandledRejectionHandler,
} from './types';

type WxHandler = (err: string) => void;
type WxRejectionHandler = (res: { reason: string }) => void;

const state: { errorHandler?: WxHandler; rejectionHandler?: WxRejectionHandler } = {};

function getWx(): WxMonitorAPI | undefined {
  return (globalThis as { wx?: WxMonitorAPI }).wx;
}

export const miniProgramAdapter: PlatformAdapter = {
  platform: 'mini_program',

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
    const wxApi = getWx();
    if (!wxApi) return;
    const h: WxHandler = (err) => handler(err);
    state.errorHandler = h;
    wxApi.onError(h);
  },

  offError() {
    const wxApi = getWx();
    if (wxApi && state.errorHandler) {
      wxApi.offError?.(state.errorHandler);
      state.errorHandler = undefined;
    }
  },

  onUnhandledRejection(handler: PlatformUnhandledRejectionHandler) {
    const wxApi = getWx();
    if (!wxApi) return;
    const h: WxRejectionHandler = (res) => handler(res.reason);
    state.rejectionHandler = h;
    wxApi.onUnhandledRejection(h);
  },

  offUnhandledRejection() {
    const wxApi = getWx();
    if (wxApi && state.rejectionHandler) {
      wxApi.offUnhandledRejection?.(state.rejectionHandler);
      state.rejectionHandler = undefined;
    }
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
    const wxApi = getWx();
    if (!wxApi?.getPerformance) return undefined;
    const entries = wxApi.getPerformance().getEntries();
    const appLaunch = entries.find((e) => e.name === 'appLaunch');
    const firstRender = entries.find((e) => e.name === 'firstRender');
    return {
      appLaunch: appLaunch?.duration ?? 0,
      firstRender: firstRender?.duration ?? 0,
    };
  },

  countVisibleNodes() {
    return 1;
  },
};
