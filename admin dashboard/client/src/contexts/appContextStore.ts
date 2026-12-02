import { createContext, useContext } from 'react';
import type { ActorIdentity } from '../api/client';

export type ThemeMode = 'light' | 'dark' | 'high-contrast';

export interface ToastItem {
  id: string;
  tone: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface AppContextValue {
  actor: ActorIdentity;
  setActor: (actor: ActorIdentity) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toasts: ToastItem[];
  notify: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export const PRESET_ACTORS: Array<{ label: string; actor: ActorIdentity }> = [
  { label: 'Officer A (Author)', actor: { name: 'Officer A', role: 'author' } },
  { label: 'Officer B (Reviewer)', actor: { name: 'Officer B', role: 'reviewer' } },
  { label: 'Officer C (Publisher)', actor: { name: 'Officer C', role: 'publisher' } },
  { label: 'Chief Editor (Admin)', actor: { name: 'Chief Editor', role: 'admin' } },
];

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
