import { render, screen } from '@testing-library/react';
import { FormField } from './FormField';

describe('FormField', () => {
  it('renders label', () => {
    render(<FormField label="Email" name="email" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('renders input by default', () => {
    render(<FormField label="Email" name="email" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('shows error message when error prop provided', () => {
    render(<FormField label="Email" name="email" error="Email is required" />);
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  it('does not show error element when no error', () => {
    render(<FormField label="Email" name="email" />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('passes placeholder to input', () => {
    render(<FormField label="Email" name="email" placeholder="you@example.com" />);
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
  });

  it('passes type to input', () => {
    render(<FormField label="Password" name="password" type="password" />);
    expect(screen.getByRole('textbox', { hidden: true })).toHaveAttribute('type', 'password');
  });
});
