import type { Integration } from '../core/integration';
import type { ReplayOptions } from '../types';

/** rrweb 事件缓冲，参考 Sentry Session Replay */
type RrwebEvent = {
  type: number;
  timestamp: number;
  data: unknown;
};

export function createReplayIntegration(options: ReplayOptions = {}): Integration {
  let stopRecord: (() => void) | undefined;
  let buffer: RrwebEvent[] = [];
  let flushTimer: ReturnType<typeof setInterval> | undefined;

  return {
    name: 'Replay',
    setup(client) {
      if (options.enabled === false || client.getPlatform() !== 'web') return;

      const maxDuration = (options.maxDuration ?? 300) * 1000;
      const flushInterval = options.flushInterval ?? 10000;
      const startedAt = Date.now();

      void startReplay();

      async function startReplay() {
        try {
          const { record } = await import('rrweb');
          const stop = record({
            emit(event: RrwebEvent) {
              buffer.push(event);
              if (Date.now() - startedAt > maxDuration) {
                void flush();
                stopRecord?.();
              }
            },
            maskAllInputs: options.maskAllInputs ?? true,
            blockSelector: '.replayer-wrapper, .rr-block',
            recordCrossOriginIframes: false,
          });
          stopRecord = typeof stop === 'function' ? stop : undefined;
        } catch {
          client.captureMessage('Session replay failed to start (rrweb not available)', 'warning');
        }
      }

      async function flush() {
        if (buffer.length === 0) return;
        const events = buffer;
        buffer = [];
        client.captureEvent({
          type: 'replay',
          level: 'info',
          message: 'Session replay chunk',
          extra: {
            events,
            eventCount: events.length,
          },
        });
      }

      flushTimer = setInterval(() => {
        void flush();
      }, flushInterval);

      client.getAdapter().addEventListener?.('visibilitychange', () => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
          void flush();
        }
      });
    },
    teardown() {
      stopRecord?.();
      if (flushTimer) clearInterval(flushTimer);
    },
  };
}
