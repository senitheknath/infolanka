import React from 'react';
import bgMainWebp from '../../../assets/auth/BG_main.webp';
import { BrandLogo } from '../../../components/common/BrandLogo';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden px-4 py-8">
      <img
        src={bgMainWebp}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 block h-full w-full select-none object-cover object-center"
      />

      {/* Brand header + frosted-glass dark login card */}
      <main className="relative z-10 flex w-full max-w-[420px] flex-col items-center gap-6">
        <BrandLogo
          variant="horizontal"
          surface="dark"
          size={null}
          style={{ animationDelay: '650ms' }}
          className="auth-anim-stagger w-[240px] select-none drop-shadow-[0_4px_16px_rgba(4,12,34,0.35)] sm:w-[270px]"
        />
        {children}
      </main>
    </div>
  );
}
