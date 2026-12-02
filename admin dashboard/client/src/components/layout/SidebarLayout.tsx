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
  Menu,
  Phone,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../../contexts/appContextStore';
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="brand-header-gradient flex items-center gap-3 px-4 py-4 text-white">
        <BrandLogo size={38} />
        <div className="min-w-0">
          <div className="truncate text-sm font-bold leading-tight">{t('app.name')}</div>
        </div>
      </div>

      <div className="px-3 pt-3">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex w-full items-center justify-between rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] px-3 py-2 text-xs text-[var(--color-text-muted)] hover:border-[var(--color-action-primary)] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" strokeWidth={1.8} />
            {t('app.quickSearch')}
          </span>
          <kbd className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-1.5 py-0.5 text-[10px] font-semibold">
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
                `flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-action-primary-soft)] text-[var(--color-action-primary)] font-semibold'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] hover:text-[var(--color-text-primary)]'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
              <span>{t(item.labelKey)}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[var(--color-border-subtle)] p-3">
        <NavLink
          to="/settings"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center justify-between rounded-[12px] bg-[var(--color-bg-surface-subtle)] px-3 py-2 text-xs hover:opacity-90"
        >
          <div className="min-w-0">
            <div className="truncate font-semibold text-[var(--color-text-primary)]">
              {actor.name}
            </div>
            <div className="capitalize text-[var(--color-text-muted)]">
              {t('app.roleLabel')}: {actor.role}
            </div>
          </div>
          <span className="rounded-full bg-[var(--color-action-primary)] px-2 py-0.5 text-[10px] font-semibold text-white uppercase">
            {actor.role}
          </span>
        </NavLink>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-link">
        {t('app.skipToContent')}
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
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
              className="absolute top-3 right-3 z-10 rounded-lg bg-white/20 p-1.5 text-white cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.8} />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top header */}
        <header className="brand-header-gradient flex items-center justify-between px-4 py-3 text-white lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t('app.openMenu')}
              className="rounded-lg p-1.5 hover:bg-white/15 cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <BrandLogo size={30} />
            <span className="text-sm font-bold">{t('app.name')}</span>
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t('app.openSearch')}
            className="rounded-lg p-1.5 hover:bg-white/15 cursor-pointer"
          >
            <Search className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </header>

        {!isOnline && (
          <div
            role="status"
            className="border-b border-[var(--color-semantic-warning)]/30 bg-[var(--color-semantic-warning-soft)] px-4 py-2 text-xs font-medium text-[var(--color-semantic-warning)]"
          >
            {t('app.offlineBanner')}
          </div>
        )}

        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <GlobalSearchModal />
      <ToastViewport />
    </div>
  );
}
