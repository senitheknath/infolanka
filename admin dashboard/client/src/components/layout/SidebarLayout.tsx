import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Home,
  Image as ImageIcon,
  Link2,
  LogOut,
  Menu,
  Phone,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../../contexts/appContextStore';
import { useAuth } from '../../features/auth/authContextStore';
import { BrandLogo } from '../common/BrandLogo';
import { ToastViewport } from '../common/UiPrimitives';
import { GlobalSearchModal } from './GlobalSearchModal';

const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.dashboard', icon: Home, end: true },
  { to: '/guides', labelKey: 'nav.guides', icon: FileText },
  { to: '/contacts', labelKey: 'nav.contacts', icon: Phone },
  { to: '/agencies', labelKey: 'nav.agencies', icon: Building2 },
  { to: '/documents', labelKey: 'nav.documents', icon: FileCheck2 },
  { to: '/sources', labelKey: 'nav.sources', icon: Link2 },
  { to: '/media', labelKey: 'nav.media', icon: ImageIcon },
  { to: '/review-queue', labelKey: 'nav.reviewQueue', icon: ClipboardCheck },
  { to: '/reports', labelKey: 'nav.reports', icon: AlertTriangle },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
] as const;

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const { actor, setSearchOpen, t, isOnline } = useApp();
  const { logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col bg-[var(--color-bg-surface)]">
      <div className="flex items-center gap-2.5 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3.5">
        <BrandLogo size={32} variant="main" />
        <BrandLogo size={22} variant="horizontal" />
      </div>

      <div className="px-3 pt-3">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex w-full items-center justify-between rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] px-3 py-2 text-[13px] text-[var(--color-text-secondary)] hover:border-[var(--color-action-primary)] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-4 w-4 text-[var(--color-text-secondary)]" strokeWidth={1.75} />
            {t('app.quickSearch')}
          </span>
          <kbd className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
            Ctrl+K
          </kbd>
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label={t('app.primaryNav')}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-bg-active-nav)] text-[var(--color-text-primary)] font-semibold'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] hover:text-[var(--color-text-primary)]'
                }`
              }
            >
              <Icon
                className="h-[17px] w-[17px] shrink-0 text-[var(--color-text-secondary)]"
                strokeWidth={1.75}
              />
              <span>{t(item.labelKey)}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[var(--color-border-subtle)] p-3">
        <NavLink
          to="/settings"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center justify-between rounded-[8px] bg-[var(--color-bg-surface-subtle)] px-3 py-2 text-[13px] hover:opacity-90"
        >
          <div className="min-w-0">
            <div className="truncate font-medium text-[var(--color-text-primary)]">
              {actor.name}
            </div>
            <div className="capitalize text-xs text-[var(--color-text-secondary)]">
              {t('app.roleLabel')}: {actor.role.replace('_', ' ')}
            </div>
          </div>
          <span className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text-primary)] uppercase">
            {actor.role.replace('_', ' ')}
          </span>
        </NavLink>

        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            void logout();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-surface-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          <span>{t('auth.signOut')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh w-screen max-w-full overflow-hidden bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-link">
        {t('app.skipToContent')}
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden h-full w-64 shrink-0 border-r border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] lg:flex lg:flex-col">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/45 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <aside className="relative h-full w-64 bg-[var(--color-bg-surface)] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label={t('app.closeMenu')}
              className="absolute top-3 right-3 z-10 rounded-[8px] p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[var(--color-bg-canvas)]">
        {/* Mobile top header */}
        <header className="flex shrink-0 items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3 text-[var(--color-text-primary)] lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t('app.openMenu')}
              className="rounded-[8px] p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <BrandLogo size={28} variant="main" />
            <BrandLogo size={18} variant="horizontal" />
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t('app.openSearch')}
            className="rounded-[8px] p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
          >
            <Search className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </header>

        {!isOnline && (
          <div
            role="status"
            className="shrink-0 border-b border-[var(--color-semantic-warning)]/30 bg-[var(--color-semantic-warning-soft)] px-4 py-2 text-xs font-medium text-[var(--color-semantic-warning)]"
          >
            {t('app.offlineBanner')}
          </div>
        )}

        <main id="main-content" className="min-w-0 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      <GlobalSearchModal />
      <ToastViewport />
    </div>
  );
}
