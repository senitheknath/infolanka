import React from 'react';
import bgPng from '../../../assets/auth/BG.png';
import bgWebp from '../../../assets/auth/BG.webp';
import horizontalLockup from '../../../assets/auth/Horizontal_Lockup.png';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#2360be] px-4 py-8">
      {/* Stage 1 (0ms - 400ms): Blue ambient background scaling 1.05 -> 1 */}
      <div
        aria-hidden="true"
        className="auth-ambient-bg auth-anim-bg pointer-events-none fixed inset-0 select-none"
      />

      {/* Stage 2 (300ms - 800ms): Subtle dark architectural/grid sketch overlay */}
      <div
        aria-hidden="true"
        className="auth-anim-sketch pointer-events-none fixed inset-0 select-none"
      >
        <picture className="block h-full w-full opacity-55 mix-blend-multiply">
          <source srcSet={bgWebp} type="image/webp" />
          <img src={bgPng} alt="" className="h-full w-full object-cover object-center" />
        </picture>
        <div className="auth-architectural-grid absolute inset-0 opacity-65" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(6,14,36,0.48)_100%)]" />
      </div>

      {/* Stage 3 (650ms - 1200ms): Brand header + frosted-glass dark login card */}
      <main className="relative z-10 flex w-full max-w-[420px] flex-col items-center gap-6">
        <img
          src={horizontalLockup}
          alt="Taprofind"
          style={{ animationDelay: '650ms' }}
          className="auth-anim-stagger h-auto w-[240px] select-none object-contain drop-shadow-[0_4px_16px_rgba(4,12,34,0.35)] sm:w-[270px]"
        />
        {children}
      </main>
    </div>
  );
}
