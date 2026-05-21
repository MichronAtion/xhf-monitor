import type { IntegrationClient } from '../core/integration-client';
import type { Integration } from '../core/integration';
import type { BreadcrumbOptions } from '../types';

export function createBreadcrumbIntegration(options: BreadcrumbOptions = {}): Integration {
  const maxBreadcrumbs = options.maxBreadcrumbs ?? 100;

  return {
    name: 'Breadcrumb',
    setup(client) {
      if (options.enabled === false) return;
      client.getScope().setMaxBreadcrumbs(maxBreadcrumbs);

      if (options.console !== false && client.getPlatform() === 'web') {
        patchConsole(client);
      }

      if (options.dom !== false && client.getPlatform() === 'web') {
        patchDomClick(client);
      }

      if (options.navigation !== false && client.getPlatform() === 'web') {
        patchHistory(client);
      }
    },
  };
}

function patchConsole(client: IntegrationClient): void {
  (['log', 'info', 'warn', 'error', 'debug'] as const).forEach((level) => {
    const original = console[level].bind(console);
    console[level] = (...args: unknown[]) => {
      client.addBreadcrumb({
        type: 'console',
        category: 'console',
        message: args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '),
        level: level === 'warn' ? 'warning' : level === 'error' ? 'error' : 'info',
      });
      original(...args);
    };
  });
}

function patchDomClick(client: IntegrationClient): void {
  if (typeof document === 'undefined') return;
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName?.toLowerCase();
      const id = target.id ? `#${target.id}` : '';
      const cls =
        typeof target.className === 'string' && target.className
          ? `.${target.className.split(' ').filter(Boolean).join('.')}`
          : '';
      client.addBreadcrumb({
        type: 'click',
        category: 'ui.click',
        message: `${tag}${id}${cls}`,
        data: {
          xpath: getXPath(target),
        },
      });
    },
    true,
  );
}

function patchHistory(client: IntegrationClient): void {
  if (typeof history === 'undefined' || typeof window === 'undefined') return;

  const wrapHistoryMethod = (method: 'pushState' | 'replaceState') => {
    const original = history[method].bind(history);
    history[method] = (...args: Parameters<History['pushState']>) => {
      client.addBreadcrumb({
        type: 'navigation',
        category: 'navigation',
        message: `${method}: ${String(args[2] ?? '')}`,
        data: { url: String(args[2] ?? '') },
      });
      return original(...args);
    };
  };

  wrapHistoryMethod('pushState');
  wrapHistoryMethod('replaceState');

  window.addEventListener('popstate', () => {
    client.addBreadcrumb({
      type: 'navigation',
      category: 'navigation',
      message: `popstate: ${location.href}`,
    });
  });
}

function getXPath(el: HTMLElement): string {
  if (!el.parentElement) return el.tagName.toLowerCase();
  const siblings = Array.from(el.parentElement.children).filter((c) => c.tagName === el.tagName);
  const idx = siblings.indexOf(el) + 1;
  return `${getXPath(el.parentElement)}/${el.tagName.toLowerCase()}[${idx}]`;
}
