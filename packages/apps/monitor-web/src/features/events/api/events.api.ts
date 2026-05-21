import { http } from '@/shared/api/http';
import type { GetEventDetailResponse, GetEventsResponse, MonitorEvent } from '../types';

export type GetEventsQuery = {
  appId?: string;
  type?: MonitorEvent['type'];
  level?: MonitorEvent['level'];
  limit?: number;
};

export async function getEvents(query?: GetEventsQuery): Promise<GetEventsResponse> {
  const { data } = await http.get<GetEventsResponse>('/events', { params: query });
  return data;
}

export async function getEventDetail(eventId: string): Promise<GetEventDetailResponse> {
  const { data } = await http.get<GetEventDetailResponse>(`/events/${eventId}`);
  return data;
}
