import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TabBar } from './TabBar';

const tabs = [
  { id: 'live', label: 'Live' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
];

describe('TabBar', () => {
  it('renders all tab labels', () => {
    render(<TabBar tabs={tabs} activeTab="live" onTabChange={vi.fn()} />);
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
    expect(screen.getByText('Past')).toBeInTheDocument();
  });

  it('highlights active tab', () => {
    render(<TabBar tabs={tabs} activeTab="upcoming" onTabChange={vi.fn()} />);
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveAttribute('aria-selected', 'true');
  });

  it('calls onTabChange with tab id when clicked', async () => {
    const onTabChange = vi.fn();
    render(<TabBar tabs={tabs} activeTab="live" onTabChange={onTabChange} />);
    await userEvent.click(screen.getByText('Past'));
    expect(onTabChange).toHaveBeenCalledWith('past');
  });

  it('shows badge count when provided', () => {
    const tabsWithBadge = [{ id: 'live', label: 'Live', count: 3 }, { id: 'past', label: 'Past' }];
    render(<TabBar tabs={tabsWithBadge} activeTab="live" onTabChange={vi.fn()} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
