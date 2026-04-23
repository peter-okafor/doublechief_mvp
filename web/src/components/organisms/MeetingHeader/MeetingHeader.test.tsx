import { render, screen } from '@testing-library/react';
import { MeetingHeader } from './MeetingHeader';

const meeting = {
  id: 1,
  title: 'Q1 Kickoff',
  status: 'LIVE' as const,
  platform: 'ZOOM' as const,
  botActive: true,
};

describe('MeetingHeader', () => {
  it('renders meeting title', () => {
    render(<MeetingHeader meeting={meeting} onStartBot={vi.fn()} onStopBot={vi.fn()} />);
    expect(screen.getByText('Q1 Kickoff')).toBeInTheDocument();
  });

  it('renders status badge', () => {
    render(<MeetingHeader meeting={meeting} onStartBot={vi.fn()} onStopBot={vi.fn()} />);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });

  it('renders BotControlButton', () => {
    render(<MeetingHeader meeting={meeting} onStartBot={vi.fn()} onStopBot={vi.fn()} />);
    expect(screen.getByRole('button', { name: /stop bot/i })).toBeInTheDocument();
  });

  it('shows start button when bot not active', () => {
    render(<MeetingHeader meeting={{ ...meeting, botActive: false }} onStartBot={vi.fn()} onStopBot={vi.fn()} />);
    expect(screen.getByRole('button', { name: /start transcription/i })).toBeInTheDocument();
  });
});
