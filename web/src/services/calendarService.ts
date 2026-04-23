import { api } from './api';

export const calendarService = {
  getAuthUrl: () => api.get('/calendar/auth-url'),
  getEvents: () => api.get('/calendar/events'),
  getStatus: () => api.get('/calendar/status'),
  disconnect: () => api.delete('/calendar/disconnect'),
};
