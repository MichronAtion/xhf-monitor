import type { Integration } from '../core/integration';
import type { MonitorPlatform } from './event';

export interface ReplayOptions {
  enabled?: boolean;
  /** 单次会话最大录制时长（秒） */
  maxDuration?: number;
  /** 脱敏：屏蔽所有 input */
  maskAllInputs?: boolean;
  /** 批量上报间隔（毫秒） */
  flushInterval?: number;
}

export interface BlankScreenOptions {
  enabled?: boolean;
  /** 页面加载后延迟检测（毫秒） */
  delay?: number;
  /** 采样根节点，默认 body */
  rootSelector?: string;
  /** 空白判定：可见节点数低于该值 */
  minVisibleNodes?: number;
}

export interface PerformanceOptions {
  enabled?: boolean;
  /** 是否采集 Web Vitals（LCP / FID / CLS） */
  webVitals?: boolean;
  /** 是否采集 Navigation Timing */
  navigation?: boolean;
  /** 慢资源阈值（毫秒） */
  slowResourceThreshold?: number;
}

export interface RequestOptions {
  enabled?: boolean;
  /** 慢请求阈值（毫秒） */
  slowThreshold?: number;
  /** 是否记录请求体（注意隐私） */
  captureBodies?: boolean;
  /** 忽略的 URL 模式 */
  denyUrls?: (string | RegExp)[];
}

export interface BreadcrumbOptions {
  enabled?: boolean;
  /** 最大面包屑数量 */
  maxBreadcrumbs?: number;
  /** 是否记录 console */
  console?: boolean;
  /** 是否记录 DOM 点击 */
  dom?: boolean;
  /** 是否记录 history 路由 */
  navigation?: boolean;
}

export interface MonitorSDKConfig {
  endpoint: string;
  appId: string;
  env?: string;
  release?: string;
  platform?: MonitorPlatform | 'auto';
  sampleRate?: number;
  flushInterval?: number;
  /** 是否启用内置 integrations，默认 true */
  defaultIntegrations?: boolean;
  /** 自定义 integrations（参考 Sentry Integrations） */
  integrations?: Integration[];
  replay?: ReplayOptions;
  blankScreen?: BlankScreenOptions;
  performance?: PerformanceOptions;
  request?: RequestOptions;
  breadcrumb?: BreadcrumbOptions;
}
