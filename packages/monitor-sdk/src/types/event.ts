export type MonitorLevel = 'fatal' | 'error' | 'warning' | 'info' | 'debug';

export type MonitorEventType =
  | 'error'
  | 'request'
  | 'performance'
  | 'blank_screen'
  | 'breadcrumb'
  | 'replay'
  | 'custom';

export type MonitorPlatform = 'web' | 'mini_program' | 'uni_app';

export interface Breadcrumb {
  type: 'navigation' | 'click' | 'console' | 'http' | 'custom';
  category?: string;
  message?: string;
  level?: MonitorLevel;
  data?: Record<string, unknown>;
  timestamp: number;
}

export interface UserContext {
  id?: string;
  email?: string;
  username?: string;
  [key: string]: unknown;
}

export interface MonitorEvent {
  eventId: string;
  type: MonitorEventType;
  level: MonitorLevel;
  message: string;
  platform: MonitorPlatform;
  timestamp: number;
  appId: string;
  env: string;
  release?: string;
  url?: string;
  stack?: string;
  breadcrumbs: Breadcrumb[];
  tags: Record<string, string>;
  extra: Record<string, unknown>;
  user?: UserContext;
}
