import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
  showLabel: string;
  hideLabel: string;
  autoComplete?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  icon,
  showLabel,
  hideLabel,
  autoComplete = 'current-password',
  disabled,
  style,
  className = '',
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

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
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          disabled={disabled}
          className="h-12 w-full rounded-[12px] border border-white/20 bg-slate-900/65 pr-11 pl-10 text-[14px] text-white placeholder:text-slate-400 transition-colors focus:border-[var(--color-action-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-action-primary)] disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          disabled={disabled}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-[8px] p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-action-primary)] cursor-pointer disabled:opacity-50"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" strokeWidth={1.8} />
          ) : (
            <Eye className="h-4 w-4" strokeWidth={1.8} />
          )}
        </button>
      </div>
    </div>
  );
}
