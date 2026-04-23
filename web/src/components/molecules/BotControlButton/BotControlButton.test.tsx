import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BotControlButton } from './BotControlButton';

describe('BotControlButton', () => {
  it('shows "Start Transcription" when bot not active', () => {
    render(<BotControlButton botActive={false} onStart={vi.fn()} onStop={vi.fn()} />);
    expect(screen.getByRole('button', { name: /start transcription/i })).toBeInTheDocument();
  });

  it('shows "Stop Bot" when bot is active', () => {
    render(<BotControlButton botActive={true} onStart={vi.fn()} onStop={vi.fn()} />);
    expect(screen.getByRole('button', { name: /stop bot/i })).toBeInTheDocument();
  });

  it('calls onStart when start button clicked', async () => {
    const onStart = vi.fn();
    render(<BotControlButton botActive={false} onStart={onStart} onStop={vi.fn()} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('shows confirm dialog before stopping', async () => {
    render(<BotControlButton botActive={true} onStart={vi.fn()} onStop={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /stop bot/i }));
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
  });

  it('calls onStop when confirm clicked', async () => {
    const onStop = vi.fn();
    render(<BotControlButton botActive={true} onStart={vi.fn()} onStop={onStop} />);
    await userEvent.click(screen.getByRole('button', { name: /stop bot/i }));
    await userEvent.click(screen.getByRole('button', { name: /stop/i }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('dismisses dialog on cancel', async () => {
    render(<BotControlButton botActive={true} onStart={vi.fn()} onStop={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /stop bot/i }));
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(<BotControlButton botActive={false} onStart={vi.fn()} onStop={vi.fn()} loading />);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });
});
