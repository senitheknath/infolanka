import React, { useCallback, useEffect, useState } from 'react';
import type { UserRole } from '@shared/index';
import { setApiActor, type ActorIdentity } from '../api/client';
import { AppContext, type ThemeMode, type ToastItem } from './appContextStore';

const ACTOR_STORAGE_KEY = 'infolanka_actor_v1';
const THEME_STORAGE_KEY = 'infolanka_theme_v1';

function loadInitialActor(): ActorIdentity {
  try {
    const raw = localStorage.getItem(ACTOR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { name?: string; role?: UserRole };
      if (parsed.name && parsed.role) {
        return { name: parsed.name, role: parsed.role };
      }
    }
  } catch {
    // ignore storage read error
  }
  return { name: 'Chief Editor', role: 'admin' };
}

function loadInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'high-contrast') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [actor, setActorState] = useState<ActorIdentity>(() => {
    const initial = loadInitialActor();
    setApiActor(initial);
    return initial;
  });
  const [theme, setThemeState] = useState<ThemeMode>(loadInitialTheme);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const setActor = useCallback((next: ActorIdentity) => {
    setActorState(next);
    setApiActor(next);
    try {
      localStorage.setItem(ACTOR_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    const duration = toast.actionLabel ? 7000 : 4500;
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  // Global Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <AppContext.Provider
      value={{
        actor,
        setActor,
        theme,
        setTheme,
        toasts,
        notify,
        dismissToast,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
