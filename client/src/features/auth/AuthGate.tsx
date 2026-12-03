import React from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from './authContextStore';
import { LoginPage } from './LoginPage';
import { AuthLayout } from './components/AuthLayout';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <AuthLayout>
        <div
          role="status"
          aria-live="polite"
          className="auth-anim-card flex items-center justify-center rounded-[24px] border border-white/15 bg-slate-950/70 p-8 shadow-[0_32px_80px_-16px_rgba(2,6,23,0.68)] backdrop-blur-xl"
        >
          <Loader2 className="h-6 w-6 animate-spin text-white" />
        </div>
      </AuthLayout>
    );
  }

  if (status !== 'authenticated') {
    return <LoginPage />;
  }

  return <>{children}</>;
}
