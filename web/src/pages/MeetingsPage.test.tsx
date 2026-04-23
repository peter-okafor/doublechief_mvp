import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/authSlice';
import meetingsReducer from '../store/meetingsSlice';
import actionItemsReducer from '../store/actionItemsSlice';
import { MeetingsPage } from './MeetingsPage';

vi.mock('../services/meetingService', () => ({
  meetingService: { list: vi.fn().mockResolvedValue({ data: [] }) },
}));

function renderPage() {
  const store = configureStore({
    reducer: { auth: authReducer, meetings: meetingsReducer, actionItems: actionItemsReducer },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <MeetingsPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('MeetingsPage', () => {
  it('renders tab bar', () => {
    renderPage();
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
    expect(screen.getByText('Past')).toBeInTheDocument();
  });

  it('switches tab on click', async () => {
    renderPage();
    await userEvent.click(screen.getByText('Upcoming'));
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveAttribute('aria-selected', 'true');
  });
});
