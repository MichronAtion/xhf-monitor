import type { Integration } from '../core/integration';
import type { PerformanceOptions } from '../types';

export function createPerformanceIntegration(options: PerformanceOptions = {}): Integration {
  return {
    name: 'Performance',
    setup(client) {
      if (options.enabled === false) return;

      const reportNavigation = () => {
        const timing = client.getAdapter().getPerformanceTiming?.();
        if (!timing || Object.keys(timing).length === 0) return;
        client.captureEvent({
          type: 'performance',
          level: 'info',
          message: 'Navigation timing',
          extra: { metrics: timing, kind: 'navigation' },
        });
      };

      const reportResources = () => {
        if (typeof performance === 'undefined') return;
        const threshold = options.slowResourceThreshold ?? 1000;
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const slow = resources
          .filter((r) => r.duration >= threshold)
          .slice(0, 20)
          .map((r) => ({
            name: r.name,
            duration: Math.round(r.duration),
            size: r.transferSize,
            type: r.initiatorType,
          }));
        if (slow.length > 0) {
          client.captureEvent({
            type: 'performance',
            level: 'warning',
            message: `Slow resources (${slow.length})`,
            extra: { resources: slow, kind: 'resource' },
          });
        }
      };

      const reportWebVitals = () => {
        if (!options.webVitals || typeof PerformanceObserver === 'undefined') return;

        try {
          const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const last = entries[entries.length - 1];
            if (last) {
              client.captureEvent({
                type: 'performance',
                level: 'info',
                message: 'LCP',
                extra: { lcp: last.startTime, kind: 'web-vital' },
              });
            }
          });
          lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch {
          // unsupported
        }

        let cls = 0;
        try {
          const clsObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as (PerformanceEntry & { value?: number })[]) {
              if (!(entry as { hadRecentInput?: boolean }).hadRecentInput) {
                cls += entry.value ?? 0;
              }
            }
          });
          clsObserver.observe({ type: 'layout-shift', buffered: true });
          client.getAdapter().addEventListener?.('visibilitychange', () => {
            if (document.visibilityState === 'hidden' && cls > 0) {
              client.captureEvent({
                type: 'performance',
                level: cls > 0.25 ? 'warning' : 'info',
                message: 'CLS',
                extra: { cls, kind: 'web-vital' },
              });
            }
          });
        } catch {
          // unsupported
        }
      };

      const run = () => {
        if (options.navigation !== false) reportNavigation();
        reportResources();
        if (options.webVitals) reportWebVitals();
      };

      if (client.getPlatform() === 'web' && typeof document !== 'undefined') {
        if (document.readyState === 'complete') {
          run();
        } else {
          window.addEventListener('load', run, { once: true });
        }
      } else {
        setTimeout(run, 1000);
      }
    },
  };
}
