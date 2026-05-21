import type { Integration } from '../core/integration';
import type {
  PlatformErrorHandler,
  PlatformUnhandledRejectionHandler,
} from '../platforms/types';

export function createGlobalErrorIntegration(): Integration {
  return {
    name: 'GlobalError',
    setup(client) {
      const adapter = client.getAdapter();

      const onError: PlatformErrorHandler = (message, stack, extra) => {
        client.captureException(message, { stack, extra });
      };
      const onUnhandledRejection: PlatformUnhandledRejectionHandler = (message, stack) => {
        client.captureException(message, {
          stack,
          extra: { errorType: 'unhandledrejection' },
        });
      };

      adapter.onError(onError);
      adapter.onUnhandledRejection(onUnhandledRejection);
    },
    teardown(client) {
      const adapter = client.getAdapter();
      adapter.offError();
      adapter.offUnhandledRejection();
    },
  };
}
