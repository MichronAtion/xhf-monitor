import type { AlertFilterFormValues, AlertStatus, AlertSeverity } from "../types";

export type AlertQuery = {
  status?: AlertStatus;
  severity?: AlertSeverity;
  service?: string;
  page?: number;
  pageSize?: number;
}

/** 仅映射后端已支持的查询参数 */
export function toAlertQuery(values: AlertFilterFormValues): AlertQuery {
  const query: AlertQuery = {
    page: values.page ?? 1,
    pageSize: values.pageSize ?? 20,
  };
  if (values.status) query.status = values.status;
  if (values.severity) query.severity = values.severity;
  if (values.service?.trim()) query.service = values.service.trim();
  return query;
}
