import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50 dark:focus:border-brand-500 ${
            error ? 'border-accent-rose focus:border-accent-rose focus:ring-accent-rose/20' : ''
          } ${className}`}
          {...props}
        />
        {error && (
          <span className="text-xs text-accent-rose font-medium">{error}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
