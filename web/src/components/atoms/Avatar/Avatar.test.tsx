import { render, screen } from '@testing-library/react';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('shows initials when no avatarUrl', () => {
    render(<Avatar firstName="John" lastName="Doe" />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('renders img when avatarUrl given', () => {
    render(<Avatar firstName="John" lastName="Doe" avatarUrl="https://example.com/avatar.png" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/avatar.png');
  });

  it('applies sm size class', () => {
    const { container } = render(<Avatar firstName="A" lastName="B" size="sm" />);
    expect(container.firstChild).toHaveClass('w-8', 'h-8');
  });

  it('applies md size class by default', () => {
    const { container } = render(<Avatar firstName="A" lastName="B" />);
    expect(container.firstChild).toHaveClass('w-10', 'h-10');
  });

  it('applies lg size class', () => {
    const { container } = render(<Avatar firstName="A" lastName="B" size="lg" />);
    expect(container.firstChild).toHaveClass('w-14', 'h-14');
  });

  it('uppercases initials', () => {
    render(<Avatar firstName="peter" lastName="okafor" />);
    expect(screen.getByText('PO')).toBeInTheDocument();
  });
});
