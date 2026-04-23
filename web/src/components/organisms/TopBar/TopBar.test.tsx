import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopBar } from './TopBar';

describe('TopBar', () => {
  it('renders page title', () => {
    render(<TopBar title="Meetings" onJoinNow={vi.fn()} />);
    expect(screen.getByText('Meetings')).toBeInTheDocument();
  });

  it('renders Join Now button', () => {
    render(<TopBar title="Home" onJoinNow={vi.fn()} />);
    expect(screen.getByRole('button', { name: /join now/i })).toBeInTheDocument();
  });

  it('calls onJoinNow when Join Now clicked', async () => {
    const onJoinNow = vi.fn();
    render(<TopBar title="Home" onJoinNow={onJoinNow} />);
    await userEvent.click(screen.getByRole('button', { name: /join now/i }));
    expect(onJoinNow).toHaveBeenCalledTimes(1);
  });

  it('shows pending action item count badge', () => {
    render(<TopBar title="Home" onJoinNow={vi.fn()} pendingActionItems={7} />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('does not show badge when pending count is 0', () => {
    render(<TopBar title="Home" onJoinNow={vi.fn()} pendingActionItems={0} />);
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });
});
