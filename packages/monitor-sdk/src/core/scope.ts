import type { Breadcrumb, UserContext } from '../types';

export class Scope {
  private breadcrumbs: Breadcrumb[] = [];
  private maxBreadcrumbs = 100;
  user: UserContext | undefined;
  tags: Record<string, string> = {};
  extra: Record<string, unknown> = {};

  setMaxBreadcrumbs(max: number): void {
    this.maxBreadcrumbs = max;
  }

  setUser(user: UserContext | undefined): void {
    this.user = user;
  }

  setTag(key: string, value: string): void {
    this.tags[key] = value;
  }

  setExtra(key: string, value: unknown): void {
    this.extra[key] = value;
  }

  addBreadcrumb(crumb: Omit<Breadcrumb, 'timestamp'> & { timestamp?: number }): void {
    this.breadcrumbs.push({
      ...crumb,
      timestamp: crumb.timestamp ?? Date.now(),
    });
    if (this.breadcrumbs.length > this.maxBreadcrumbs) {
      this.breadcrumbs.shift();
    }
  }

  getBreadcrumbs(): Breadcrumb[] {
    return [...this.breadcrumbs];
  }

  clearBreadcrumbs(): void {
    this.breadcrumbs = [];
  }
}
