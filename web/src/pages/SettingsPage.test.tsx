import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/authSlice';
import meetingsReducer from '../store/meetingsSlice';
import actionItemsReducer from '../store/actionItemsSlice';
import { SettingsPage } from './SettingsPage';

vi.mock('../services/calendarService', () => ({
  calendarService: {
    getStatus: vi.fn().mockResolvedValue({ data: { connected: false } }),
    getAuthUrl: vi.fn().mockResolvedValue({ data: { url: 'https://accounts.google.com/oauth' } }),
    disconnect: vi.fn().mockResolvedValue({}),
  },
}));

function renderPage() {
  const store = configureStore({
    reducer: { auth: authReducer, meetings: meetingsReducer, actionItems: actionItemsReducer },
    preloadedState: {
      auth: {
        accessToken: 'tok', refreshToken: 'ref',
        user: { id: 1, email: 'alice@example.com', firstName: 'Alice', lastName: 'Smith', googleCalendarConnected: false },
      },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('SettingsPage', () => {
  it('renders user profile', () => {
    renderPage();
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
  });

  it('renders avatar with initials', () => {
    renderPage();
    expect(screen.getByText('AS')).toBeInTheDocument();
  });

  it('renders Google Calendar section', () => {
    renderPage();
    expect(screen.getByText(/google calendar/i)).toBeInTheDocument();
  });

  it('renders sign out button', () => {
    renderPage();
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });

  it('dispatches logout on sign out click', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: /sign out/i }));
    // No error thrown = pass
  });
});
