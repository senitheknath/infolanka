import { useEffect, useState } from 'react';
import { Check, Database, Palette, Shield } from 'lucide-react';
import { UserRoleSchema, type UserRole } from '@shared/index';
import { api } from '../api/client';
import { PRESET_ACTORS, useApp, type ThemeMode } from '../contexts/appContextStore';
import { Card, INPUT_CLASS, LABEL_CLASS } from '../components/common/UiPrimitives';

export function SettingsPage() {
  const { actor, setActor, theme, setTheme, notify } = useApp();
  const [health, setHealth] = useState<{
    ok: boolean;
    dataRoot: string;
    counts: Record<string, number>;
  } | null>(null);

  useEffect(() => {
    api
      .health()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Simulate officer roles for workflow testing, switch accessibility themes, and inspect
          storage.
        </p>
      </div>

      {/* Role Switcher */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-[var(--color-action-primary)]" strokeWidth={1.8} />
          <div>
            <h2 className="text-base font-bold">Officer Role Simulator (v1 Auth Boundary)</h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Enforces editorial separation of duties: the officer who authored a guide cannot
              approve it.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {PRESET_ACTORS.map((preset) => {
            const active = actor.name === preset.actor.name && actor.role === preset.actor.role;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setActor(preset.actor);
                  notify({ tone: 'info', title: `Switched to ${preset.label}` });
                }}
                className={`flex items-center justify-between rounded-[12px] border p-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary-soft)] text-[var(--color-action-primary)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-surface-subtle)]'
                }`}
              >
                <span>{preset.label}</span>
                {active && <Check className="h-4 w-4" />}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          <div>
            <label htmlFor="custom-actor-name" className={LABEL_CLASS}>
              Officer Display Name
            </label>
            <input
              id="custom-actor-name"
              type="text"
              value={actor.name}
              onChange={(e) => setActor({ ...actor, name: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="custom-actor-role" className={LABEL_CLASS}>
              Permission Role
            </label>
            <select
              id="custom-actor-role"
              value={actor.role}
              onChange={(e) => setActor({ ...actor, role: e.target.value as UserRole })}
              className={INPUT_CLASS}
            >
              {UserRoleSchema.options.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Theme Switcher */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-[var(--color-action-primary)]" strokeWidth={1.8} />
          <div>
            <h2 className="text-base font-bold">Design System Theme Mode</h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              WCAG AA calibrated tokens from the Sri Lanka Information Center design system.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              {
                id: 'light',
                label: 'Light (Default)',
                desc: 'Clean civic canvas (#F4F7FC) with #005FB8 WCAG AA actions.',
              },
              {
                id: 'dark',
                label: 'Dark Mode',
                desc: 'Low-glare navy surface (#121E37) with calibrated azure tokens.',
              },
              {
                id: 'high-contrast',
                label: 'High Contrast (HC)',
                desc: 'Maximum legibility borders & text (#000000 on #FFFFFF).',
              },
            ] as const
          ).map((opt) => {
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id as ThemeMode)}
                className={`rounded-[12px] border p-3.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary-soft)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-surface-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>{opt.label}</span>
                  {active && <Check className="h-4 w-4 text-[var(--color-action-primary)]" />}
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Storage Info */}
      <Card className="p-5 space-y-2">
        <div className="flex items-center gap-2">
          <Database className="h-5 w-5 text-[var(--color-action-primary)]" strokeWidth={1.8} />
          <h2 className="text-base font-bold">Local File Storage</h2>
        </div>
        {health ? (
          <div className="text-xs text-[var(--color-text-secondary)] space-y-1">
            <p>
              Data path:{' '}
              <code className="font-mono text-[var(--color-text-primary)]">{health.dataRoot}</code>
            </p>
            <p>
              Guides: {health.counts.guides} · Contacts: {health.counts.contacts} · Agencies:{' '}
              {health.counts.agencies} · Documents: {health.counts.documents} · Sources:{' '}
              {health.counts.sources}
            </p>
          </div>
        ) : (
          <p className="text-xs text-[var(--color-semantic-danger)]">
            Unable to connect to backend server on port 3001.
          </p>
        )}
      </Card>
    </div>
  );
}
