import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MeetingCard } from './MeetingCard';

const baseMeeting = {
  id: 1,
  title: 'Q1 Planning',
  status: 'UPCOMING' as const,
  platform: 'GOOGLE_MEET' as const,
  meetingUrl: 'https://meet.google.com/abc',
  startTime: '2024-03-15T10:00:00Z',
  transcriptCount: 0,
  actionItemCount: 0,
};

describe('MeetingCard', () => {
  it('renders meeting title', () => {
    render(<MeetingCard meeting={baseMeeting} onClick={vi.fn()} />);
    expect(screen.getByText('Q1 Planning')).toBeInTheDocument();
  });

  it('renders status badge', () => {
    render(<MeetingCard meeting={baseMeeting} onClick={vi.fn()} />);
    expect(screen.getByText('UPCOMING')).toBeInTheDocument();
  });

  it('shows LiveBadge when status is LIVE', () => {
    render(<MeetingCard meeting={{ ...baseMeeting, status: 'LIVE' }} onClick={vi.fn()} />);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });

  it('calls onClick when card clicked', async () => {
    const onClick = vi.fn();
    render(<MeetingCard meeting={baseMeeting} onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledWith(1);
  });

  it('shows transcript count', () => {
    render(<MeetingCard meeting={{ ...baseMeeting, transcriptCount: 42 }} onClick={vi.fn()} />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('shows action item count', () => {
    render(<MeetingCard meeting={{ ...baseMeeting, actionItemCount: 5 }} onClick={vi.fn()} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('shows platform label', () => {
    render(<MeetingCard meeting={baseMeeting} onClick={vi.fn()} />);
    expect(screen.getByText(/google meet/i)).toBeInTheDocument();
  });
});
