import { api } from './api';

export interface CreateMeetingData {
  title: string;
  description?: string;
  platform?: string;
  meetingUrl?: string;
  startTime?: string;
  endTime?: string;
}

export interface JoinNowData {
  meetingUrl: string;
  title?: string;
}

export const meetingService = {
  create: (data: CreateMeetingData) => api.post('/meetings', data),
  joinNow: (data: JoinNowData) => api.post('/meetings/join-now', data),
  list: (page = 0, size = 20) => api.get('/meetings', { params: { page, size } }),
  listByStatus: (status: string) => api.get('/meetings/by-status', { params: { status } }),
  getById: (id: number) => api.get(`/meetings/${id}`),
  update: (id: number, data: Partial<CreateMeetingData>) => api.put(`/meetings/${id}`, data),
  delete: (id: number) => api.delete(`/meetings/${id}`),
  startBot: (id: number) => api.post(`/meetings/${id}/bot/start`),
  stopBot: (id: number) => api.post(`/meetings/${id}/bot/stop`),
};
