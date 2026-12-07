import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-ink-muted"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded border bg-paper-card px-3 py-2 text-sm text-ink placeholder-line-strong transition-colors duration-100 ease-out focus:outline-none ${
          error
            ? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger'
            : 'border-line focus:border-line-strong focus:ring-1 focus:ring-line-strong'
        } disabled:bg-paper-base ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
