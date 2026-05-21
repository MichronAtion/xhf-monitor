import { MonitorClient } from './core/client';

export { MonitorClient } from './core/client';
export { Scope } from './core/scope';
export type { Integration } from './core/integration';
export * from './integrations';
export * from './platforms';
export type {
  Breadcrumb,
  BlankScreenOptions,
  BreadcrumbOptions,
  MonitorEvent,
  MonitorEventType,
  MonitorLevel,
  MonitorPlatform,
  MonitorSDKConfig,
  PerformanceOptions,
  ReplayOptions,
  RequestOptions,
  UserContext,
} from './types';

let defaultClient: MonitorClient | null = null;

export function init(config: import('./types').MonitorSDKConfig): MonitorClient {
  defaultClient = new MonitorClient(config);
  defaultClient.init();
  return defaultClient;
}

export function getClient(): MonitorClient | null {
  return defaultClient;
}

export function captureException(
  error: string | Error,
  context?: { stack?: string; extra?: Record<string, unknown> },
): void {
  defaultClient?.captureException(error, context);
}

export function captureMessage(message: string, level?: import('./types').MonitorLevel): void {
  defaultClient?.captureMessage(message, level);
}

export function captureEvent(input: Parameters<MonitorClient['captureEvent']>[0]): void {
  defaultClient?.captureEvent(input);
}

export function addBreadcrumb(
  crumb: Parameters<MonitorClient['addBreadcrumb']>[0],
): void {
  defaultClient?.addBreadcrumb(crumb);
}

export function flush(): Promise<void> {
  return defaultClient?.flush() ?? Promise.resolve();
}

export function close(): Promise<void> {
  const p = defaultClient?.close() ?? Promise.resolve();
  defaultClient = null;
  return p;
}
