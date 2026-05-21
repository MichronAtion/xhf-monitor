import { menuItems } from './menu';

const ERROR_LIST_PATHS = new Set([
  '/frontend-error-report/js-error',
  '/frontend-error-report/resource-error',
  '/frontend-error-report/promise-error',
]);

const PERFORMANCE_LIST_PATHS = new Set([
  '/performance-monitor/page-stuck',
  '/performance-monitor/page-load-time',
  '/performance-monitor/page-performance-metrics',
]);

export type ActiveMenu = {
  selectedKey: string;
  openKeys: string[];
};

function findMenuMatch(pathname: string): ActiveMenu | null {
  for (const item of menuItems) {
    if (item.path === pathname) {
      return { selectedKey: pathname, openKeys: item.children ? [item.path] : [] };
    }

    for (const child of item.children ?? []) {
      if (pathname === child.path || pathname.startsWith(`${child.path}/`)) {
        return { selectedKey: child.path, openKeys: [item.path] };
      }
    }
  }

  return null;
}

export function resolveActiveMenu(pathname: string, fromPath?: string): ActiveMenu {
  const matched = findMenuMatch(pathname);
  if (matched) return matched;

  if (pathname.startsWith('/events/')) {
    const selectedKey =
      fromPath && ERROR_LIST_PATHS.has(fromPath)
        ? fromPath
        : '/frontend-error-report/js-error';
    return { selectedKey, openKeys: ['/frontend-error-report'] };
  }

  if (pathname.startsWith('/performance-monitor/reports/')) {
    const selectedKey =
      fromPath && PERFORMANCE_LIST_PATHS.has(fromPath)
        ? fromPath
        : '/performance-monitor/page-performance-metrics';
    return { selectedKey, openKeys: ['/performance-monitor'] };
  }

  return { selectedKey: pathname, openKeys: [] };
}

export function isErrorListPath(path: string): boolean {
  return ERROR_LIST_PATHS.has(path);
}
