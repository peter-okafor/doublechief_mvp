import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MeetingsList } from './MeetingsList';

const meetings = [
  { id: 1, title: 'Sprint Review', status: 'LIVE' as const, platform: 'ZOOM' as const, transcriptCount: 10, actionItemCount: 2 },
  { id: 2, title: 'Design Sync', status: 'UPCOMING' as const, platform: 'GOOGLE_MEET' as const, transcriptCount: 0, actionItemCount: 0 },
  { id: 3, title: 'Retro', status: 'COMPLETED' as const, platform: 'TEAMS' as const, transcriptCount: 80, actionItemCount: 5 },
];

describe('MeetingsList', () => {
  it('renders empty state when no meetings', () => {
    render(<MeetingsList meetings={[]} onMeetingClick={vi.fn()} />);
    expect(screen.getByText(/no meetings/i)).toBeInTheDocument();
  });

  it('renders all meeting cards', () => {
    render(<MeetingsList meetings={meetings} onMeetingClick={vi.fn()} />);
    expect(screen.getByText('Sprint Review')).toBeInTheDocument();
    expect(screen.getByText('Design Sync')).toBeInTheDocument();
    expect(screen.getByText('Retro')).toBeInTheDocument();
  });

  it('calls onMeetingClick with meeting id', async () => {
    const onMeetingClick = vi.fn();
    render(<MeetingsList meetings={meetings} onMeetingClick={onMeetingClick} />);
    await userEvent.click(screen.getAllByRole('button')[0]);
    expect(onMeetingClick).toHaveBeenCalledWith(1);
  });

  it('filters meetings by status when filter prop given', () => {
    render(<MeetingsList meetings={meetings} onMeetingClick={vi.fn()} filterStatus="LIVE" />);
    expect(screen.getByText('Sprint Review')).toBeInTheDocument();
    expect(screen.queryByText('Design Sync')).not.toBeInTheDocument();
  });
});
