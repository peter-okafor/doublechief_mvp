import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarEventsList } from './CalendarEventsList';

const events = [
  { id: 'e1', summary: 'Sprint Planning', start: '2024-03-20T10:00:00Z', end: '2024-03-20T11:00:00Z', meetLink: 'https://meet.google.com/abc' },
  { id: 'e2', summary: 'Design Review', start: '2024-03-21T14:00:00Z', end: '2024-03-21T15:00:00Z', meetLink: 'https://meet.google.com/xyz' },
];

describe('CalendarEventsList', () => {
  it('renders event titles', () => {
    render(<CalendarEventsList events={events} onJoin={vi.fn()} />);
    expect(screen.getByText('Sprint Planning')).toBeInTheDocument();
    expect(screen.getByText('Design Review')).toBeInTheDocument();
  });

  it('renders empty state when no events', () => {
    render(<CalendarEventsList events={[]} onJoin={vi.fn()} />);
    expect(screen.getByText(/no upcoming events/i)).toBeInTheDocument();
  });

  it('calls onJoin with meetLink when Join button clicked', async () => {
    const onJoin = vi.fn();
    render(<CalendarEventsList events={events} onJoin={onJoin} />);
    await userEvent.click(screen.getAllByRole('button', { name: /join/i })[0]);
    expect(onJoin).toHaveBeenCalledWith(events[0]);
  });

  it('shows Join button for events with meetLink', () => {
    render(<CalendarEventsList events={events} onJoin={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: /join/i })).toHaveLength(2);
  });
});
