import { getDefaultIntegrations } from '../integrations/default';
import { getPlatformAdapter } from '../platforms';
import type { PlatformAdapter } from '../platforms/types';
import { sendEvents } from '../transport';
import type {
  Breadcrumb,
  MonitorEvent,
  MonitorLevel,
  MonitorPlatform,
  MonitorSDKConfig,
  UserContext,
} from '../types';
import { createEventId } from '../utils/id';
import type { CaptureInput, IntegrationClient } from './integration-client';
import type { Integration } from './integration';
import { Scope } from './scope';

export class MonitorClient implements IntegrationClient {
  private readonly config: Required<
    Pick<MonitorSDKConfig, 'env' | 'flushInterval' | 'sampleRate' | 'defaultIntegrations'>
  > &
    MonitorSDKConfig;
  private readonly scope = new Scope();
  private readonly adapter: PlatformAdapter;
  private readonly platform: MonitorPlatform;
  private readonly queue: MonitorEvent[] = [];
  private integrations: Integration[] = [];
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private initialized = false;

  constructor(config: MonitorSDKConfig) {
    this.config = {
      env: 'production',
      flushInterval: 5000,
      sampleRate: 1,
      defaultIntegrations: true,
      ...config,
    };
    const platformOption = this.config.platform ?? 'auto';
    this.adapter = getPlatformAdapter(platformOption);
    this.platform = this.adapter.platform;
  }

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    const defaults =
      this.config.defaultIntegrations !== false ? getDefaultIntegrations(this.config) : [];
    this.integrations = [...defaults, ...(this.config.integrations ?? [])];
    for (const integration of this.integrations) {
      integration.setup(this);
    }

    this.flushTimer = setInterval(() => {
      void this.flush();
    }, this.config.flushInterval);
  }

  getAdapter(): PlatformAdapter {
    return this.adapter;
  }

  getPlatform(): MonitorPlatform {
    return this.platform;
  }

  getScope(): Scope {
    return this.scope;
  }

  setUser(user: UserContext | undefined): void {
    this.scope.setUser(user);
  }

  setTag(key: string, value: string): void {
    this.scope.setTag(key, value);
  }

  addBreadcrumb(crumb: Omit<Breadcrumb, 'timestamp'> & { timestamp?: number }): void {
    this.scope.addBreadcrumb(crumb);
  }

  captureMessage(message: string, level: MonitorLevel = 'info'): void {
    this.captureEvent({ type: 'custom', level, message });
  }

  captureException(
    error: string | Error,
    context?: { stack?: string; extra?: Record<string, unknown> },
  ): void {
    const message = error instanceof Error ? error.message : error;
    const stack = error instanceof Error ? error.stack : context?.stack;
    this.captureEvent({
      type: 'error',
      level: 'error',
      message,
      stack,
      extra: context?.extra,
    });
  }

  /** 自定义上报（参考 Sentry captureEvent） */
  captureEvent(input: CaptureInput): void {
    if (Math.random() > (this.config.sampleRate ?? 1)) {
      return;
    }

    const event: MonitorEvent = {
      eventId: createEventId(),
      type: input.type,
      level: input.level ?? 'info',
      message: input.message,
      platform: this.platform,
      timestamp: Date.now(),
      appId: this.config.appId,
      env: this.config.env ?? 'production',
      release: this.config.release,
      url: this.adapter.getCurrentUrl(),
      stack: input.stack,
      breadcrumbs: this.scope.getBreadcrumbs(),
      tags: { ...this.scope.tags },
      extra: { ...this.scope.extra, ...input.extra },
      user: this.scope.user,
    };

    this.queue.push(event);
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    const batch = this.queue.splice(0, this.queue.length);
    const ok = await sendEvents(this.config.endpoint, batch);
    if (!ok) {
      this.queue.unshift(...batch);
    }
  }

  async close(): Promise<void> {
    for (const integration of [...this.integrations].reverse()) {
      integration.teardown?.(this);
    }
    this.integrations = [];
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    await this.flush();
    this.initialized = false;
  }
}
