export type MonitorLevel = 'fatal' | 'error' | 'warning' | 'info' | 'debug';

export type MonitorEventType =
  | 'error'
  | 'request'
  | 'performance'
  | 'blank_screen'
  | 'breadcrumb'
  | 'replay'
  | 'custom';

export type Breadcrumb = {
  type: 'navigation' | 'click' | 'console' | 'http' | 'custom';
  category?: string;
  message?: string;
  level?: MonitorLevel;
  data?: Record<string, unknown>;
  timestamp: number;
};

export type MonitorEvent = {
  eventId: string;
  type: MonitorEventType;
  level: MonitorLevel;
  message: string;
  platform: string;
  timestamp: number;
  appId: string;
  env: string;
  release?: string;
  url?: string;
  stack?: string;
  breadcrumbs: Breadcrumb[];
  tags: Record<string, string>;
  extra: Record<string, unknown>;
  user?: Record<string, unknown>;
};

export type GetEventsResponse = {
  list: MonitorEvent[];
  total: number;
};

export type GetEventDetailResponse = {
  event: MonitorEvent;
  replayEvents: MonitorEvent[];
};

export type ErrorCategory = 'js' | 'resource' | 'promise' | 'all';
