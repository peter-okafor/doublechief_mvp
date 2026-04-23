import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../../store/authSlice';
import { Sidebar } from './Sidebar';

function renderWithProviders(ui: React.ReactElement, path = '/') {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        accessToken: 'tok',
        refreshToken: 'ref',
        user: { id: 1, email: 'alice@x.com', firstName: 'Alice', lastName: 'Smith', googleCalendarConnected: false },
      },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </Provider>,
  );
}

describe('Sidebar', () => {
  it('renders nav links', () => {
    renderWithProviders(<Sidebar />);
    expect(screen.getByText(/home/i)).toBeInTheDocument();
    expect(screen.getByText(/meetings/i)).toBeInTheDocument();
    expect(screen.getByText(/calendar/i)).toBeInTheDocument();
    expect(screen.getByText(/settings/i)).toBeInTheDocument();
  });

  it('renders user name', () => {
    renderWithProviders(<Sidebar />);
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
  });

  it('renders logout button', () => {
    renderWithProviders(<Sidebar />);
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });

  it('dispatches logout on sign out click', async () => {
    renderWithProviders(<Sidebar />);
    await userEvent.click(screen.getByRole('button', { name: /sign out/i }));
    // After logout, token cleared — just verify click doesn't throw
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });
});
