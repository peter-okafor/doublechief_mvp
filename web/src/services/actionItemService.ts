import { api } from './api';

export interface CreateActionItemData {
  title: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
}

export const actionItemService = {
  getByMeeting: (meetingId: number) => api.get(`/meetings/${meetingId}/action-items`),
  create: (meetingId: number, data: CreateActionItemData) =>
    api.post(`/meetings/${meetingId}/action-items`, data),
  generate: (meetingId: number) => api.post(`/meetings/${meetingId}/action-items/generate`),
  update: (id: number, data: Partial<CreateActionItemData>) => api.put(`/action-items/${id}`, data),
  toggle: (id: number) => api.post(`/action-items/${id}/toggle`),
  delete: (id: number) => api.delete(`/action-items/${id}`),
  getPending: () => api.get('/action-items/pending'),
  getPendingCount: () => api.get('/action-items/pending/count'),
};
