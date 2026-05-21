import type { ErrorCategory, MonitorEvent } from '../types';

export function classifyError(event: MonitorEvent): ErrorCategory {
  const msg = event.message.toLowerCase();
  if (msg.includes('unhandled rejection') || msg.includes('promise')) {
    return 'promise';
  }
  const filename = event.extra?.filename;
  if (
    typeof filename === 'string' ||
    msg.includes('script error') ||
    event.tags?.errorType === 'resource'
  ) {
    return 'resource';
  }
  return 'js';
}

export function matchesErrorCategory(event: MonitorEvent, category: ErrorCategory): boolean {
  if (category === 'all') return true;
  return classifyError(event) === category;
}
