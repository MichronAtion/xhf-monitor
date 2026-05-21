import type { PlatformAdapter } from '../platforms/types';
import type { Breadcrumb, MonitorEventType, MonitorLevel, MonitorPlatform } from '../types';
import type { Scope } from './scope';

export type CaptureInput = {
  type: MonitorEventType;
  level?: MonitorLevel;
  message: string;
  stack?: string;
  extra?: Record<string, unknown>;
};

/** Integration 可用的 Client 能力面，避免 integration ↔ client 循环依赖 */
export interface IntegrationClient {
  getAdapter(): PlatformAdapter;
  getPlatform(): MonitorPlatform;
  getScope(): Scope;
  captureException(
    error: string | Error,
    context?: { stack?: string; extra?: Record<string, unknown> },
  ): void;
  captureMessage(message: string, level?: MonitorLevel): void;
  captureEvent(input: CaptureInput): void;
  addBreadcrumb(crumb: Omit<Breadcrumb, 'timestamp'> & { timestamp?: number }): void;
}
