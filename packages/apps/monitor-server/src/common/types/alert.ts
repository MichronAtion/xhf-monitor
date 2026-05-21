export type AlertStatus = 'open' | 'claimed' | 'resolved';
export type AlertSeverity = 'p1' | 'p2' | 'p3';

export interface AlertItem {
  id: string;
  status: AlertStatus;
  severity: AlertSeverity;
  service: string;
  title: string;
  occurredAt: string;
  eventId?: string;
  appId?: string;
}

export interface GetAlertsQuery {
  status?: AlertStatus;
  severity?: AlertSeverity;
  service?: string;
  page?: number;
  pageSize?: number;
}

export interface GetAlertsResponse {
  list: AlertItem[];
  total: number;
  page: number;
  pageSize: number;
}
