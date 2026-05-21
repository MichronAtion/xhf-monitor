import type { Integration } from '../core/integration';
import type { BlankScreenOptions } from '../types';

export function createBlankScreenIntegration(options: BlankScreenOptions = {}): Integration {
  return {
    name: 'BlankScreen',
    setup(client) {
      if (options.enabled === false) return;

      const delay = options.delay ?? 3000;
      const rootSelector = options.rootSelector ?? 'body';
      const minVisibleNodes = options.minVisibleNodes ?? 1;

      const check = () => {
        const count = client.getAdapter().countVisibleNodes?.(rootSelector) ?? 0;
        if (count < minVisibleNodes) {
          client.captureEvent({
            type: 'blank_screen',
            level: 'error',
            message: 'Blank screen detected',
            extra: {
              visibleNodes: count,
              rootSelector,
              threshold: minVisibleNodes,
            },
          });
        }
      };

      if (client.getPlatform() === 'web' && typeof document !== 'undefined') {
        const schedule = () => setTimeout(check, delay);
        if (document.readyState === 'complete') {
          schedule();
        } else {
          window.addEventListener('load', schedule, { once: true });
        }
      } else {
        setTimeout(check, delay);
      }
    },
  };
}
