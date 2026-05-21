import type {
  PlatformAdapter,
  PlatformErrorHandler,
  PlatformUnhandledRejectionHandler,
} from './types';

export const webAdapter: PlatformAdapter = {
  platform: 'web',

  getCurrentUrl() {
    return typeof location !== 'undefined' ? location.href : undefined;
  },

  onError(handler: PlatformErrorHandler) {
    if (typeof window === 'undefined') return;
    const listener = (event: ErrorEvent) => {
      handler(event.message, event.error?.stack, {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    };
    (webAdapter as PlatformAdapter & { _errorListener?: typeof listener })._errorListener = listener;
    window.addEventListener('error', listener);
  },

  offError() {
    const listener = (webAdapter as PlatformAdapter & { _errorListener?: (e: ErrorEvent) => void })
      ._errorListener;
    if (listener && typeof window !== 'undefined') {
      window.removeEventListener('error', listener);
    }
  },

  onUnhandledRejection(handler: PlatformUnhandledRejectionHandler) {
    if (typeof window === 'undefined') return;
    const listener = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const message =
        reason instanceof Error ? reason.message : String(reason ?? 'Unhandled rejection');
      const stack = reason instanceof Error ? reason.stack : undefined;
      handler(message, stack);
    };
    (webAdapter as PlatformAdapter & { _rejectionListener?: typeof listener })._rejectionListener =
      listener;
    window.addEventListener('unhandledrejection', listener);
  },

  offUnhandledRejection() {
    const listener = (
      webAdapter as PlatformAdapter & { _rejectionListener?: (e: PromiseRejectionEvent) => void }
    )._rejectionListener;
    if (listener && typeof window !== 'undefined') {
      window.removeEventListener('unhandledrejection', listener);
    }
  },

  getPerformanceTiming() {
    if (typeof performance === 'undefined') return undefined;
    const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (!nav) return undefined;
    return {
      dns: nav.domainLookupEnd - nav.domainLookupStart,
      tcp: nav.connectEnd - nav.connectStart,
      ttfb: nav.responseStart - nav.requestStart,
      domReady: nav.domContentLoadedEventEnd - nav.startTime,
      load: nav.loadEventEnd - nav.startTime,
    };
  },

  countVisibleNodes(rootSelector = 'body') {
    if (typeof document === 'undefined') return 0;
    const root = document.querySelector(rootSelector) ?? document.body;
    if (!root) return 0;
    let count = 0;
    const walk = (node: Element) => {
      const style = window.getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return;
      }
      if (node.children.length === 0 && node.textContent?.trim()) {
        count += 1;
        return;
      }
      for (const child of node.children) {
        walk(child);
      }
      if (node.textContent?.trim() && node.children.length > 0) {
        count += 1;
      }
    };
    walk(root);
    return count;
  },

  addEventListener(type, handler, options) {
    if (typeof window !== 'undefined') {
      window.addEventListener(type, handler, options);
    }
  },

  removeEventListener(type, handler) {
    if (typeof window !== 'undefined') {
      window.removeEventListener(type, handler);
    }
  },
};
