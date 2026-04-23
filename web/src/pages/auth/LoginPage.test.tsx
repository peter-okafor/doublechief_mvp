import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../store/authSlice';
import { LoginPage } from './LoginPage';
import * as authService from '../../services/authService';

vi.mock('../../services/authService');

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

function renderPage() {
  const store = configureStore({ reducer: { auth: authReducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders email and password fields', () => {
    renderPage();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('renders sign in button', () => {
    renderPage();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('calls authService.login on submit', async () => {
    vi.mocked(authService.authService.login).mockResolvedValue({
      data: { accessToken: 'tok', refreshToken: 'ref', user: { id: 1, email: 'a@b.com', firstName: 'A', lastName: 'B', googleCalendarConnected: false } },
    } as any);

    renderPage();
    await userEvent.type(screen.getByLabelText(/email/i), 'a@b.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'pass123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authService.authService.login).toHaveBeenCalledWith({ email: 'a@b.com', password: 'pass123' });
    });
  });

  it('redirects to / on success', async () => {
    vi.mocked(authService.authService.login).mockResolvedValue({
      data: { accessToken: 'tok', refreshToken: 'ref', user: { id: 1, email: 'a@b.com', firstName: 'A', lastName: 'B', googleCalendarConnected: false } },
    } as any);

    renderPage();
    await userEvent.type(screen.getByLabelText(/email/i), 'a@b.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'pass123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/'));
  });

  it('shows error message on login failure', async () => {
    vi.mocked(authService.authService.login).mockRejectedValue({
      response: { data: { message: 'Invalid credentials' } },
    });

    renderPage();
    await userEvent.type(screen.getByLabelText(/email/i), 'x@x.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument());
  });
});
