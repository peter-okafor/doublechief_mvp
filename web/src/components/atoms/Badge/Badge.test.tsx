import { render, screen } from '@testing-library/react';
import { LiveBadge, StatusBadge, PriorityBadge } from './Badge';

describe('LiveBadge', () => {
  it('renders LIVE text', () => {
    render(<LiveBadge />);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });

  it('contains a pulsing dot element', () => {
    const { container } = render(<LiveBadge />);
    expect(container.querySelector('.animate-ping')).toBeInTheDocument();
  });
});

describe('StatusBadge', () => {
  it('renders LIVE status with green color', () => {
    render(<StatusBadge status="LIVE" />);
    const badge = screen.getByText('LIVE');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('text-live');
  });

  it('renders UPCOMING status with blue color', () => {
    render(<StatusBadge status="UPCOMING" />);
    const badge = screen.getByText('UPCOMING');
    expect(badge).toHaveClass('text-secondary');
  });

  it('renders COMPLETED status with muted color', () => {
    render(<StatusBadge status="COMPLETED" />);
    const badge = screen.getByText('COMPLETED');
    expect(badge).toHaveClass('text-text-muted');
  });

  it('renders CANCELLED status', () => {
    render(<StatusBadge status="CANCELLED" />);
    expect(screen.getByText('CANCELLED')).toBeInTheDocument();
  });
});

describe('PriorityBadge', () => {
  it('renders HIGH priority with red color', () => {
    render(<PriorityBadge priority="HIGH" />);
    const badge = screen.getByText('HIGH');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('text-error');
  });

  it('renders MEDIUM priority with yellow color', () => {
    render(<PriorityBadge priority="MEDIUM" />);
    expect(screen.getByText('MEDIUM')).toHaveClass('text-warning');
  });

  it('renders LOW priority with muted color', () => {
    render(<PriorityBadge priority="LOW" />);
    expect(screen.getByText('LOW')).toHaveClass('text-text-muted');
  });
});
