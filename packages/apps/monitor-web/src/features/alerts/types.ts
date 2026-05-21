import type { Dayjs } from 'dayjs';
export type AlertStatus = "open" | "claimed" | "resolved";
export type AlertSeverity = "p1" | "p2" | "p3";
export type AlertFilterFormValues = {
  status?: AlertStatus;
  severity?: AlertSeverity;
  service?: string;
  timeRange?: [Dayjs, Dayjs];
  page?: number;
  pageSize?: number;
};

export type AlertItem = {
  id: string;
  eventId?: string;
  appId?: string;
  status: AlertStatus;
  severity: AlertSeverity;
  service: string;
  title: string;
  occurredAt: string;
}

export type GetAlertsResponse = {
  list: AlertItem[];
  total: number;
  page: number;
  pageSize: number;
}
