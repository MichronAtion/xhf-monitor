import { http } from '@/shared/api/http';
import type { GetPerformanceSummaryResponse } from '../types';

export async function getPerformanceSummary(params?: {
  appId?: string;
  limit?: number;
}): Promise<GetPerformanceSummaryResponse> {
  const { data } = await http.get<GetPerformanceSummaryResponse>('/performance/summary', {
    params,
  });
  return data;
}
