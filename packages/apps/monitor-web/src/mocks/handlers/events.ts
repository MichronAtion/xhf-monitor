import { http, HttpResponse } from 'msw';
import type { GetEventDetailResponse, GetEventsResponse, MonitorEvent } from '@/features/events/types';
import type { GetPerformanceSummaryResponse } from '@/features/performance/types';

const now = Date.now();

const mockEvents: MonitorEvent[] = [
  {
    eventId: 'evt-perf-nav-1',
    type: 'performance',
    level: 'info',
    message: 'Navigation timing',
    platform: 'web',
    timestamp: now - 120_000,
    appId: 'monitor-web',
    env: 'development',
    url: 'http://localhost:5173/',
    breadcrumbs: [],
    tags: {},
    extra: {
      kind: 'navigation',
      metrics: { dns: 12, tcp: 28, ttfb: 180, domReady: 890, load: 1240 },
    },
  },
  {
    eventId: 'evt-perf-vital-1',
    type: 'performance',
    level: 'info',
    message: 'LCP',
    platform: 'web',
    timestamp: now - 90_000,
    appId: 'monitor-web',
    env: 'development',
    url: 'http://localhost:5173/',
    breadcrumbs: [],
    tags: {},
    extra: { kind: 'web-vital', lcp: 2100 },
  },
  {
    eventId: 'evt-perf-resource-1',
    type: 'performance',
    level: 'warning',
    message: 'Slow resources (2)',
    platform: 'web',
    timestamp: now - 60_000,
    appId: 'monitor-web',
    env: 'development',
    url: 'http://localhost:5173/dashboard',
    breadcrumbs: [],
    tags: {},
    extra: {
      kind: 'resource',
      resources: [
        { name: '/api/stats', duration: 1520, type: 'fetch', size: 420 },
        { name: '/assets/chunk.js', duration: 1180, type: 'script', size: 88000 },
      ],
    },
  },
  {
    eventId: 'evt-error-js-1',
    type: 'error',
    level: 'error',
    message: 'Cannot read properties of undefined',
    platform: 'web',
    timestamp: now - 30_000,
    appId: 'monitor-web',
    env: 'development',
    url: 'http://localhost:5173/alerts',
    stack: `TypeError: Cannot read properties of undefined
    at handleClick (AlertCenterPage.tsx:42:11)
    at onClick (table.tsx:88:5)`,
    breadcrumbs: [
      {
        type: 'navigation',
        message: 'Navigate to /alerts',
        timestamp: now - 45_000,
      },
      {
        type: 'click',
        category: 'ui',
        message: 'button.view-detail',
        timestamp: now - 31_000,
      },
    ],
    tags: { module: 'alerts' },
    extra: { lineno: 42, colno: 11 },
  },
  {
    eventId: 'evt-error-promise-1',
    type: 'error',
    level: 'error',
    message: 'Unhandled rejection: Network timeout',
    platform: 'web',
    timestamp: now - 15_000,
    appId: 'gateway',
    env: 'production',
    url: 'https://app.example.com/checkout',
    stack: 'Error: Network timeout\n    at fetchOrder (checkout.ts:12:3)',
    breadcrumbs: [],
    tags: {},
    extra: {},
  },
  {
    eventId: 'evt-replay-1',
    type: 'replay',
    level: 'info',
    message: 'Session replay chunk',
    platform: 'web',
    timestamp: now - 28_000,
    appId: 'monitor-web',
    env: 'development',
    url: 'http://localhost:5173/alerts',
    breadcrumbs: [],
    tags: {},
    extra: {
      events: [
        { type: 4, timestamp: now - 30_000, data: { href: 'http://localhost:5173/alerts' } },
        { type: 2, timestamp: now - 29_000, data: { node: { id: 1, type: 0, tagName: 'div' } } },
      ],
      eventCount: 2,
    },
  },
];

export const eventHandlers = [
  http.post('/api/events', async ({ request }) => {
    const body = (await request.json()) as { events?: MonitorEvent[] };
    const accepted = body.events?.length ?? 0;
    return HttpResponse.json({ ok: true, accepted });
  }),

  http.get('/api/events', ({ request }) => {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    let list = mockEvents.filter((e) => e.type !== 'replay');
    if (type) list = list.filter((e) => e.type === type);
    const resp: GetEventsResponse = { list, total: list.length };
    return HttpResponse.json(resp);
  }),

  http.get('/api/events/:eventId', ({ params }) => {
    const event = mockEvents.find((e) => e.eventId === params.eventId);
    if (!event) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    }
    const replayEvents =
      event.type === 'error' || event.type === 'blank_screen'
        ? mockEvents.filter((e) => e.type === 'replay' && e.appId === event.appId)
        : [];
    const resp: GetEventDetailResponse = { event, replayEvents };
    return HttpResponse.json(resp);
  }),

  http.get('/api/performance/summary', () => {
    const resp: GetPerformanceSummaryResponse = {
      list: [
        {
          url: 'http://localhost:5173/',
          appId: 'monitor-web',
          navigationLoad: 1240,
          domReady: 890,
          ttfb: 180,
          lcp: 2100,
          slowResourceCount: 0,
          reportCount: 2,
          latestEventId: 'evt-perf-vital-1',
          latestTimestamp: now - 90_000,
        },
        {
          url: 'http://localhost:5173/dashboard',
          appId: 'monitor-web',
          navigationLoad: undefined,
          domReady: undefined,
          ttfb: undefined,
          lcp: undefined,
          cls: undefined,
          slowResourceCount: 1,
          reportCount: 1,
          latestEventId: 'evt-perf-resource-1',
          latestTimestamp: now - 60_000,
        },
      ],
      total: 2,
    };
    return HttpResponse.json(resp);
  }),
];
