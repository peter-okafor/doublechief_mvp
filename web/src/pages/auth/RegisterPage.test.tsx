import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../store/authSlice';
import { RegisterPage } from './RegisterPage';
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
        <RegisterPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('RegisterPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders all fields', () => {
    renderPage();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('calls authService.register on submit', async () => {
    vi.mocked(authService.authService.register).mockResolvedValue({
      data: { accessToken: 'tok', refreshToken: 'ref', user: { id: 1, email: 'a@b.com', firstName: 'Jo', lastName: 'Doe', googleCalendarConnected: false } },
    } as any);

    renderPage();
    await userEvent.type(screen.getByLabelText(/first name/i), 'Jo');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email/i), 'a@b.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'pass123');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authService.authService.register).toHaveBeenCalledWith({
        firstName: 'Jo',
        lastName: 'Doe',
        email: 'a@b.com',
        password: 'pass123',
      });
    });
  });

  it('redirects to / on success', async () => {
    vi.mocked(authService.authService.register).mockResolvedValue({
      data: { accessToken: 'tok', refreshToken: 'ref', user: { id: 1, email: 'a@b.com', firstName: 'Jo', lastName: 'Doe', googleCalendarConnected: false } },
    } as any);

    renderPage();
    await userEvent.type(screen.getByLabelText(/first name/i), 'Jo');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email/i), 'a@b.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'pass123');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/'));
  });
});
