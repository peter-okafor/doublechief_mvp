import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/authSlice';
import meetingsReducer from '../store/meetingsSlice';
import actionItemsReducer from '../store/actionItemsSlice';
import { CalendarPage } from './CalendarPage';

vi.mock('../services/calendarService', () => ({
  calendarService: {
    getStatus: vi.fn().mockResolvedValue({ data: { connected: false } }),
    getAuthUrl: vi.fn().mockResolvedValue({ data: { url: 'https://accounts.google.com/oauth' } }),
    getEvents: vi.fn().mockResolvedValue({ data: [] }),
    disconnect: vi.fn(),
  },
}));

vi.mock('../services/meetingService', () => ({
  meetingService: { joinNow: vi.fn() },
}));

function renderPage(calendarConnected = false) {
  const store = configureStore({
    reducer: { auth: authReducer, meetings: meetingsReducer, actionItems: actionItemsReducer },
    preloadedState: {
      auth: {
        accessToken: 'tok', refreshToken: 'ref',
        user: { id: 1, email: 'a@b.com', firstName: 'A', lastName: 'B', googleCalendarConnected: calendarConnected },
      },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <CalendarPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('CalendarPage', () => {
  it('shows connect prompt when not connected', async () => {
    renderPage(false);
    await waitFor(() => expect(screen.getByText(/connect google calendar/i)).toBeInTheDocument());
  });

  it('shows Connect button when not connected', async () => {
    renderPage(false);
    await waitFor(() => expect(screen.getByRole('button', { name: /connect/i })).toBeInTheDocument());
  });
});
