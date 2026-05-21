import { http, HttpResponse } from 'msw';
import type { AlertItem, GetAlertsResponse } from '@/features/alerts/types';

const mockAlerts: AlertItem[] = Array.from({ length: 57 }).map((_, i) => ({
  id: `alert-${i + 1}`,
  eventId: i === 0 ? 'evt-error-js-1' : undefined,
  title: `Mock Alert ${i + 1}`,
  status: i % 3 === 0 ? 'open' : i % 3 === 1 ? 'claimed' : 'resolved',
  severity: i % 3 === 0 ? 'p1' : i % 3 === 1 ? 'p2' : 'p3',
  service: i % 2 === 0 ? 'gateway' : 'monitor-web',
  occurredAt: new Date(Date.now() - i * 60_000).toISOString(),
}))

export const alertHandlers = [
  http.get('/api/alerts', ({request}) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const severity = url.searchParams.get('severity');
    const service = url.searchParams.get('service');
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 20);

    let list = mockAlerts;

    if (status) list = list.filter(alert => alert.status === status);
    if (severity) list = list.filter(alert => alert.severity === severity);
    if (service) list = list.filter(alert => alert.service.includes(service));

    const total = list.length;
    const start = (page - 1) * pageSize;
    const paged = list.slice(start, start + pageSize);

    const resp: GetAlertsResponse = {
      list: paged,
      total,
      page,
      pageSize,
    }

    return HttpResponse.json(resp, { status: 200 });
  }),
]
