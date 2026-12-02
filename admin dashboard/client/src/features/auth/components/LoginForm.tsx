import React, { useState } from 'react';
import { Loader2, Lock, User } from 'lucide-react';
import { PasswordField } from './PasswordField';
import { TextField } from './TextField';

export interface LoginFormLabels {
  title: string;
  username: string;
  password: string;
  showPassword: string;
  hidePassword: string;
  submit: string;
  submitting: string;
}

interface LoginFormProps {
  labels: LoginFormLabels;
  error: string | null;
  errorNonce: number;
  submitting: boolean;
  onSubmit: (username: string, password: string) => void;
}

export function LoginForm({ labels, error, errorNonce, submitting, onSubmit }: LoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    onSubmit(username, password);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <h1
        id="login-heading"
        style={{ animationDelay: '710ms' }}
        className="auth-anim-stagger text-[22px] font-semibold tracking-tight text-white"
      >
        {labels.title}
      </h1>

      <div className="space-y-4">
        <TextField
          id="auth-username"
          label={labels.username}
          value={username}
          onChange={setUsername}
          icon={<User className="h-4 w-4" strokeWidth={1.8} />}
          autoComplete="username"
          autoFocus
          disabled={submitting}
          style={{ animationDelay: '770ms' }}
          className="auth-anim-stagger"
        />

        <PasswordField
          id="auth-password"
          label={labels.password}
          value={password}
          onChange={setPassword}
          icon={<Lock className="h-4 w-4" strokeWidth={1.8} />}
          showLabel={labels.showPassword}
          hideLabel={labels.hidePassword}
          autoComplete="current-password"
          disabled={submitting}
          style={{ animationDelay: '830ms' }}
          className="auth-anim-stagger"
        />
      </div>

      {error && (
        <p
          key={errorNonce}
          role="alert"
          aria-live="assertive"
          className="auth-error-shake truncate text-[13px] font-medium text-red-300"
        >
          {error}
        </p>
      )}

      <div style={{ animationDelay: '890ms' }} className="auth-anim-stagger">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-action-primary)] px-4 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors hover:bg-[var(--color-action-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/90 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{submitting ? labels.submitting : labels.submit}</span>
        </button>
      </div>
    </form>
  );
}
