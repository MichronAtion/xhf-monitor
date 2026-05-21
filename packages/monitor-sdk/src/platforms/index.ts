import type { MonitorPlatform } from '../types';
import { miniProgramAdapter } from './mini-program';
import type { PlatformAdapter } from './types';
import { uniAppAdapter } from './uni-app';
import { webAdapter } from './web';

export type {
  PlatformAdapter,
  PlatformErrorHandler,
  PlatformUnhandledRejectionHandler,
} from './types';
export { webAdapter, miniProgramAdapter, uniAppAdapter };

export function detectPlatform(): MonitorPlatform {
  const g = globalThis as {
    uni?: { request?: unknown };
    wx?: { request?: unknown };
  };
  if (typeof g.uni?.request === 'function') {
    return 'uni_app';
  }
  if (typeof g.wx?.request === 'function') {
    return 'mini_program';
  }
  return 'web';
}

export function getPlatformAdapter(platform: MonitorPlatform | 'auto'): PlatformAdapter {
  const resolved = platform === 'auto' ? detectPlatform() : platform;
  switch (resolved) {
    case 'mini_program':
      return miniProgramAdapter;
    case 'uni_app':
      return uniAppAdapter;
    default:
      return webAdapter;
  }
}
