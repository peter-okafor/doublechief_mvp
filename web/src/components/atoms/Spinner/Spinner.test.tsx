import { render, screen } from '@testing-library/react';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('renders with default size', () => {
    render(<Spinner />);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('applies sm size class', () => {
    render(<Spinner size="sm" />);
    expect(screen.getByTestId('spinner')).toHaveClass('w-4', 'h-4');
  });

  it('applies md size class', () => {
    render(<Spinner size="md" />);
    expect(screen.getByTestId('spinner')).toHaveClass('w-6', 'h-6');
  });

  it('applies lg size class', () => {
    render(<Spinner size="lg" />);
    expect(screen.getByTestId('spinner')).toHaveClass('w-10', 'h-10');
  });
});
