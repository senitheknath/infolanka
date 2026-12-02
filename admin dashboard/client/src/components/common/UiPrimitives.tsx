import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../contexts/appContextStore';

export type ButtonVariant =
  'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost' | 'success';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-colors rounded-[8px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const sizes = {
    sm: 'px-3 py-1.5 text-[13px] min-h-[32px]',
    md: 'px-3.5 py-2 text-[14px] min-h-[38px]',
    lg: 'px-4 py-2.5 text-[14px] min-h-[44px]',
  }[size];

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--color-action-primary)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-[var(--color-action-primary-hover)]',
    secondary:
      'bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-surface-subtle)]',
    ghost:
      'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] hover:text-[var(--color-text-primary)]',
    danger: 'bg-[var(--color-semantic-danger)] text-white hover:opacity-90',
    'danger-ghost':
      'bg-transparent text-[var(--color-semantic-danger)] hover:bg-[var(--color-semantic-danger-soft)]',
    success: 'bg-[var(--color-semantic-success)] text-white hover:opacity-90',
  };

  return (
    <button
      type={type}
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'purple';

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral:
      'bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]',
    primary:
      'bg-[var(--color-action-primary-soft)] text-[var(--color-action-primary)] border border-transparent',
    success:
      'bg-[var(--color-semantic-success-soft)] text-[var(--color-semantic-success)] border border-transparent',
    warning:
      'bg-[var(--color-semantic-warning-soft)] text-[var(--color-semantic-warning)] border border-transparent',
    danger:
      'bg-[var(--color-semantic-danger-soft)] text-[var(--color-semantic-danger)] border border-transparent',
    purple:
      'bg-[var(--color-semantic-info-purple-soft)] text-[var(--color-semantic-info-purple)] border border-transparent',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useApp();
  const labelMap: Record<string, { tone: BadgeTone; label: string }> = {
    published: { tone: 'success', label: t('status.published') },
    approved: { tone: 'primary', label: t('status.approved') },
    in_review: { tone: 'purple', label: t('status.in_review') },
    draft: { tone: 'warning', label: t('status.draft') },
    missing: { tone: 'danger', label: t('status.missing') },
    deprecated: { tone: 'neutral', label: t('status.deprecated') },
    active: { tone: 'success', label: t('status.active') },
    archived: { tone: 'neutral', label: t('status.archived') },
  };
  const cfg = labelMap[status] ?? { tone: 'neutral', label: status };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] ${className}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-6 py-12 text-center">
      {icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-action-primary-soft)] text-[var(--color-action-primary)]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-[var(--color-text-primary)]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-[var(--color-text-secondary)]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const { t } = useApp();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-[16px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 shadow-xl`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('actions.close')}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  confirmVariant = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: ButtonVariant;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useApp();
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <div className="space-y-5">
        <p className="text-sm text-[var(--color-text-secondary)]">{body}</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel ?? t('actions.cancel')}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} disabled={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function SideDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { t } = useApp();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[var(--color-border-subtle)] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('actions.close')}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function ToastViewport() {
  const { toasts, dismissToast, t } = useApp();
  if (toasts.length === 0) return null;

  const toneStyles = {
    success: 'border-[var(--color-semantic-success)] bg-[var(--color-bg-surface)]',
    warning: 'border-[var(--color-semantic-warning)] bg-[var(--color-bg-surface)]',
    error: 'border-[var(--color-semantic-danger)] bg-[var(--color-bg-surface)]',
    info: 'border-[var(--color-action-primary)] bg-[var(--color-bg-surface)]',
  };

  return (
    <div
      className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start justify-between gap-3 rounded-[12px] border-l-4 border border-[var(--color-border-subtle)] p-3.5 shadow-lg ${toneStyles[toast.tone]}`}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">{toast.title}</p>
            {toast.message && (
              <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{toast.message}</p>
            )}
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismissToast(toast.id);
                }}
                className="mt-1.5 text-xs font-semibold text-[var(--color-text-link)] underline cursor-pointer"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label={t('actions.dismiss')}
            className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      ))}
    </div>
  );
}

export const INPUT_CLASS =
  'w-full rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-action-primary)]';

export const LABEL_CLASS = 'block text-xs font-medium text-[var(--color-text-secondary)] mb-1';
