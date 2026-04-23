import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JoinNowModal } from './JoinNowModal';

describe('JoinNowModal', () => {
  it('renders modal with heading', () => {
    render(<JoinNowModal onJoin={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/join a meeting now/i)).toBeInTheDocument();
  });

  it('renders URL input', () => {
    render(<JoinNowModal onJoin={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByPlaceholderText(/paste meeting url/i)).toBeInTheDocument();
  });

  it('renders optional title input', () => {
    render(<JoinNowModal onJoin={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByPlaceholderText(/meeting title/i)).toBeInTheDocument();
  });

  it('shows error when submit with empty URL', async () => {
    render(<JoinNowModal onJoin={vi.fn()} onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /join now/i }));
    expect(screen.getByText(/url is required/i)).toBeInTheDocument();
  });

  it('calls onJoin with url and title when submitted', async () => {
    const onJoin = vi.fn();
    render(<JoinNowModal onJoin={onJoin} onClose={vi.fn()} />);
    await userEvent.type(screen.getByPlaceholderText(/paste meeting url/i), 'https://meet.google.com/abc');
    await userEvent.type(screen.getByPlaceholderText(/meeting title/i), 'Team Sync');
    await userEvent.click(screen.getByRole('button', { name: /join now/i }));
    expect(onJoin).toHaveBeenCalledWith({ meetingUrl: 'https://meet.google.com/abc', title: 'Team Sync' });
  });

  it('calls onClose when cancel button clicked', async () => {
    const onClose = vi.fn();
    render(<JoinNowModal onJoin={vi.fn()} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when backdrop clicked', async () => {
    const onClose = vi.fn();
    render(<JoinNowModal onJoin={vi.fn()} onClose={onClose} />);
    await userEvent.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalled();
  });
});
