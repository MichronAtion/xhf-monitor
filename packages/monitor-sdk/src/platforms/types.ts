import type { MonitorPlatform } from '../types';

export type PlatformErrorHandler = (
  message: string,
  stack?: string,
  extra?: Record<string, unknown>,
) => void;

export type PlatformUnhandledRejectionHandler = (
  message: string,
  stack?: string,
) => void;

export interface PlatformAdapter {
  readonly platform: MonitorPlatform;
  getCurrentUrl(): string | undefined;
  onError(handler: PlatformErrorHandler): void;
  onUnhandledRejection(handler: PlatformUnhandledRejectionHandler): void;
  offError(): void;
  offUnhandledRejection(): void;
  /** 包装网络请求（Web: fetch/xhr；小程序: wx.request；UniApp: uni.request） */
  wrapRequest?<T extends (...args: unknown[]) => unknown>(fn: T): T;
  getPerformanceTiming?(): Record<string, number> | undefined;
  /** 获取根节点子元素数量等，用于白屏检测 */
  countVisibleNodes?(rootSelector: string): number;
  addEventListener?(type: string, handler: EventListener, options?: boolean | AddEventListenerOptions): void;
  removeEventListener?(type: string, handler: EventListener): void;
}
