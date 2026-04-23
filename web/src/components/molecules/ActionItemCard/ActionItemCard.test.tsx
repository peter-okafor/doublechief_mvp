import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActionItemCard } from './ActionItemCard';

const item = {
  id: 1,
  title: 'Write test cases',
  priority: 'HIGH' as const,
  assignee: 'Alice',
  completed: false,
};

describe('ActionItemCard', () => {
  it('renders title', () => {
    render(<ActionItemCard item={item} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Write test cases')).toBeInTheDocument();
  });

  it('renders priority badge', () => {
    render(<ActionItemCard item={item} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('HIGH')).toBeInTheDocument();
  });

  it('renders assignee', () => {
    render(<ActionItemCard item={item} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('calls onToggle when checkbox clicked', async () => {
    const onToggle = vi.fn();
    render(<ActionItemCard item={item} onToggle={onToggle} onDelete={vi.fn()} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onToggle).toHaveBeenCalledWith(1);
  });

  it('calls onDelete when delete button clicked', async () => {
    const onDelete = vi.fn();
    render(<ActionItemCard item={item} onToggle={vi.fn()} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it('applies line-through when completed', () => {
    render(<ActionItemCard item={{ ...item, completed: true }} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Write test cases')).toHaveClass('line-through');
  });

  it('checkbox is checked when completed', () => {
    render(<ActionItemCard item={{ ...item, completed: true }} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });
});
