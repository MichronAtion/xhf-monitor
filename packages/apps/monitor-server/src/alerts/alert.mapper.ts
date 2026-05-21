import type { AlertItem, AlertSeverity, AlertStatus } from '../common/types/alert';
import type { MonitorEvent, MonitorLevel } from '../common/types/monitor-event';
import type { AlertEntity } from './schemas/alert.schema';

const ALERT_EVENT_TYPES = new Set<MonitorEvent['type']>(['error', 'blank_screen']);

export function shouldCreateAlert(event: MonitorEvent): boolean {
  if (!ALERT_EVENT_TYPES.has(event.type)) return false;
  return event.level === 'fatal' || event.level === 'error' || event.level === 'warning';
}

export function eventToAlertPayload(event: MonitorEvent) {
  return {
    id: `alert-${event.eventId}`,
    eventId: event.eventId,
    appId: event.appId,
    status: 'open' as AlertStatus,
    severity: levelToSeverity(event.level),
    service: event.appId,
    title: event.message.slice(0, 200),
    occurredAt: new Date(event.timestamp),
  };
}

export function toAlertItem(doc: AlertEntity): AlertItem {
  return {
    id: doc.id,
    eventId: doc.eventId,
    appId: doc.appId,
    status: doc.status,
    severity: doc.severity,
    service: doc.service,
    title: doc.title,
    occurredAt:
      doc.occurredAt instanceof Date ? doc.occurredAt.toISOString() : String(doc.occurredAt),
  };
}

function levelToSeverity(level: MonitorLevel): AlertSeverity {
  if (level === 'fatal') return 'p1';
  if (level === 'error') return 'p2';
  return 'p3';
}
