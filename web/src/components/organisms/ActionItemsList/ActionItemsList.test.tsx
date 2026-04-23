import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActionItemsList } from './ActionItemsList';

const items = [
  { id: 1, title: 'Write docs', priority: 'HIGH' as const, completed: false },
  { id: 2, title: 'Deploy to staging', priority: 'MEDIUM' as const, completed: true },
];

describe('ActionItemsList', () => {
  it('renders all action items', () => {
    render(<ActionItemsList items={items} onToggle={vi.fn()} onDelete={vi.fn()} onGenerate={vi.fn()} />);
    expect(screen.getByText('Write docs')).toBeInTheDocument();
    expect(screen.getByText('Deploy to staging')).toBeInTheDocument();
  });

  it('renders empty state when no items', () => {
    render(<ActionItemsList items={[]} onToggle={vi.fn()} onDelete={vi.fn()} onGenerate={vi.fn()} />);
    expect(screen.getByText(/no action items/i)).toBeInTheDocument();
  });

  it('renders Generate AI button', () => {
    render(<ActionItemsList items={[]} onToggle={vi.fn()} onDelete={vi.fn()} onGenerate={vi.fn()} />);
    expect(screen.getByRole('button', { name: /generate/i })).toBeInTheDocument();
  });

  it('calls onGenerate when Generate button clicked', async () => {
    const onGenerate = vi.fn();
    render(<ActionItemsList items={[]} onToggle={vi.fn()} onDelete={vi.fn()} onGenerate={onGenerate} />);
    await userEvent.click(screen.getByRole('button', { name: /generate/i }));
    expect(onGenerate).toHaveBeenCalledTimes(1);
  });

  it('calls onToggle when checkbox clicked', async () => {
    const onToggle = vi.fn();
    render(<ActionItemsList items={items} onToggle={onToggle} onDelete={vi.fn()} onGenerate={vi.fn()} />);
    await userEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(onToggle).toHaveBeenCalledWith(1);
  });
});
