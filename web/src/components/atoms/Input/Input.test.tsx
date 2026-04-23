import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input, Textarea } from './Input';

describe('Input', () => {
  it('renders with placeholder', () => {
    render(<Input placeholder="Enter email" />);
    expect(screen.getByPlaceholderText('Enter email')).toBeInTheDocument();
  });

  it('calls onChange when typed', async () => {
    const onChange = vi.fn();
    render(<Input onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'hello');
    expect(onChange).toHaveBeenCalled();
  });

  it('applies error class when error prop provided', () => {
    render(<Input error="Required" />);
    expect(screen.getByRole('textbox')).toHaveClass('border-error');
  });

  it('does not apply error class when no error', () => {
    render(<Input />);
    expect(screen.getByRole('textbox')).not.toHaveClass('border-error');
  });

  it('passes type prop', () => {
    render(<Input type="password" />);
    expect(screen.getByRole('textbox', { hidden: true })).toHaveAttribute('type', 'password');
  });
});

describe('Textarea', () => {
  it('renders textarea element', () => {
    render(<Textarea placeholder="Write something" />);
    expect(screen.getByPlaceholderText('Write something')).toBeInTheDocument();
  });

  it('applies error class when error prop provided', () => {
    render(<Textarea error="Required" />);
    expect(screen.getByRole('textbox')).toHaveClass('border-error');
  });
});
