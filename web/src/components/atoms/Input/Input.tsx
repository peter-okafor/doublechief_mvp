import { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export function Input({ error, className = '', ...rest }: InputProps) {
  return (
    <input
      className={`input-base ${error ? 'border-error focus:ring-error' : ''} ${className}`}
      {...rest}
    />
  );
}

export function Textarea({ error, className = '', ...rest }: TextareaProps) {
  return (
    <textarea
      className={`input-base resize-none ${error ? 'border-error focus:ring-error' : ''} ${className}`}
      {...rest}
    />
  );
}
