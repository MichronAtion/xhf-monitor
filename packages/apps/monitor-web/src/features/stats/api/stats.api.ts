import { http } from '@/shared/api/http';
import type { MonitorStats } from '../types';

export async function getStats(): Promise<MonitorStats> {
  const { data } = await http.get<MonitorStats>('/stats');
  return data;
}
