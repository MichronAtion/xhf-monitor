import type { AlertStatus, AlertSeverity, AlertFilterFormValues } from '../types';
import dayjs, { type Dayjs } from 'dayjs';

const statusSet = new Set<AlertStatus>(['open', 'claimed', 'resolved']);
const severitySet = new Set<AlertSeverity>(['p1', 'p2', 'p3']);

const isStatus = (v:string): v is AlertStatus => statusSet.has(v as AlertStatus);
const isSeverity = (v:string): v is AlertSeverity => severitySet.has(v as AlertSeverity);

export function parseAlertSearchParams(sp: URLSearchParams): AlertFilterFormValues {
  const statusRaw = sp.get('status');
  const severityRaw = sp.get('severity');
  const service = sp.get('service') ?? undefined;
  const from = sp.get('from');
  const to = sp.get('to');
  const page = sp.get('page') ? Number(sp.get('page')) : undefined;
  const pageSize = sp.get('pageSize') ? Number(sp.get('pageSize')) : undefined;

  const status = statusRaw && isStatus(statusRaw) ? statusRaw : undefined;
  const severity = severityRaw && isSeverity(severityRaw) ? severityRaw : undefined;

  let timeRange: [Dayjs, Dayjs] | undefined;
  
  if(from && to) {
    const fromD = dayjs(from);
    const toD = dayjs(to);
    if(fromD.isValid() && toD.isValid()) {
      timeRange = [fromD, toD];
    }
  }

  return {
    status,
    severity,
    service,
    timeRange,
    page,
    pageSize,
  }
}

export function toAlertSearchParams(values: AlertFilterFormValues): URLSearchParams {
  const sp = new URLSearchParams();
  if(values.status) {
    sp.set('status', values.status);
  }
  if(values.severity) {
    sp.set('severity', values.severity);
  }
  if(values.service) {
    sp.set('service', values.service);
  }

  if(values.timeRange) {
    sp.set('from', values.timeRange[0].toISOString());
    sp.set('to', values.timeRange[1].toISOString());
  }
  if (values.page) {
    sp.set('page', String(values.page));
  }
  if (values.pageSize) {
    sp.set('pageSize', String(values.pageSize));
  }

  return sp;
}