import { http } from '@/shared/api/http';
import type { GetAlertsResponse } from '../types';
import type { AlertQuery } from '../model/alertQueryMapper';

export async function getAlerts(query: AlertQuery): Promise<GetAlertsResponse> {
  const { data } = await http.get<GetAlertsResponse>('/alerts', { params: query });
  return data;
}
