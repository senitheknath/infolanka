import React from 'react';

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
  autoComplete?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export function TextField({
  id,
  label,
  value,
  onChange,
  icon,
  autoComplete,
  autoFocus,
  disabled,
  style,
  className = '',
}: TextFieldProps) {
  return (
    <div style={style} className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-slate-200">
        {label}
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-300"
        >
          {icon}
        </span>
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={disabled}
          className="h-12 w-full rounded-[12px] border border-white/20 bg-slate-900/65 pr-3.5 pl-10 text-[14px] text-white placeholder:text-slate-400 transition-colors focus:border-[var(--color-action-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-action-primary)] disabled:opacity-60"
        />
      </div>
    </div>
  );
}
