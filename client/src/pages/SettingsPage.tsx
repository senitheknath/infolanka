import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Lock, Palette, Shield } from 'lucide-react';
import { useApp, type ThemeMode } from '../contexts/appContextStore';
import { Badge, Card, INPUT_CLASS, LABEL_CLASS } from '../components/common/UiPrimitives';

export function SettingsPage() {
  const { actor, theme, setTheme, t } = useApp();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
    { value: 'light', label: t('settings.themeLight') },
    { value: 'dark', label: t('settings.themeDark') },
  ];

  const selectedOption = THEME_OPTIONS.find((opt) => opt.value === theme) ?? THEME_OPTIONS[0];

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.settings')}
        </h1>
      </div>

      {/* Officer Role (Read-only) */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield
              className="h-[18px] w-[18px] text-[var(--color-text-secondary)]"
              strokeWidth={1.75}
            />
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
              {t('settings.officerRoleTitle')}
            </h2>
          </div>
          <Badge tone="neutral">
            <Lock className="h-3 w-3" strokeWidth={1.75} />
            {t('settings.readOnly')}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] px-3.5 py-2.5">
            <div className="text-xs font-medium text-[var(--color-text-secondary)]">
              {t('fields.officerName')}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--color-text-primary)]">
              {actor.name}
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] px-3.5 py-2.5">
            <div className="text-xs font-medium text-[var(--color-text-secondary)]">
              {t('fields.assignedRole')}
            </div>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="text-sm font-semibold capitalize text-[var(--color-text-primary)]">
                {actor.role.replace('_', ' ')}
              </span>
              <Badge tone="primary" className="uppercase">
                {actor.role.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* System Theme Dropdown */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Palette
            className="h-[18px] w-[18px] text-[var(--color-text-secondary)]"
            strokeWidth={1.75}
          />
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
            {t('settings.systemThemeTitle')}
          </h2>
        </div>

        <div className="max-w-sm" ref={dropdownRef}>
          <label id="system-theme-label" className={LABEL_CLASS}>
            {t('fields.appearance')}
          </label>

          <div className="relative mt-1">
            {/* Trigger Button */}
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-labelledby="system-theme-label"
              onClick={() => setOpen((prev) => !prev)}
              className={`${INPUT_CLASS} flex w-full items-center justify-between rounded-[8px] text-left outline-none focus:outline-none focus-visible:outline-none`}
            >
              <span>{selectedOption.label}</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-150 ${
                  open ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Custom Rounded Dropdown Menu */}
            {open && (
              <ul
                role="listbox"
                aria-labelledby="system-theme-label"
                className="absolute left-0 right-0 z-20 mt-1.5 overflow-hidden rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface,var(--color-bg-canvas))] p-1 shadow-lg"
              >
                {THEME_OPTIONS.map((option) => {
                  const isSelected = option.value === theme;
                  return (
                    <li
                      key={option.value}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setTheme(option.value);
                        setOpen(false);
                      }}
                      className={`flex cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-[13px] transition-colors ${
                        isSelected
                          ? 'bg-[var(--color-bg-active-nav)] font-medium text-[var(--color-text-primary)]'
                          : 'text-[var(--color-text-primary)] hover:bg-[var(--color-bg-surface-subtle)]'
                      }`}
                    >
                      <span>{option.label}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
