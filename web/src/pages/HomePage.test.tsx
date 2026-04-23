import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/authSlice';
import meetingsReducer from '../store/meetingsSlice';
import actionItemsReducer from '../store/actionItemsSlice';
import { HomePage } from './HomePage';

vi.mock('../services/meetingService', () => ({
  meetingService: { list: vi.fn().mockResolvedValue({ data: [] }) },
}));

vi.mock('../services/actionItemService', () => ({
  actionItemService: { getPendingCount: vi.fn().mockResolvedValue({ data: 0 }) },
}));

function renderPage() {
  const store = configureStore({
    reducer: { auth: authReducer, meetings: meetingsReducer, actionItems: actionItemsReducer },
    preloadedState: {
      auth: {
        accessToken: 'tok',
        refreshToken: 'ref',
        user: { id: 1, email: 'a@b.com', firstName: 'Alice', lastName: 'B', googleCalendarConnected: false },
      },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('HomePage', () => {
  it('renders welcome heading', () => {
    renderPage();
    expect(screen.getByText(/welcome/i)).toBeInTheDocument();
  });

  it('renders Join Now CTA', () => {
    renderPage();
    expect(screen.getByRole('button', { name: /join a meeting now/i })).toBeInTheDocument();
  });

  it("renders today's meetings section", () => {
    renderPage();
    expect(screen.getByText(/today/i)).toBeInTheDocument();
  });
});
