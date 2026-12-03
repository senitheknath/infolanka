import React from 'react';

export function LoginCard({ children }: { children: React.ReactNode }) {
  return (
    <section
      aria-labelledby="login-heading"
      className="auth-anim-card w-full max-w-[420px] rounded-[24px] border border-white/15 bg-slate-950/70 p-8 shadow-[0_32px_80px_-16px_rgba(2,6,23,0.68),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl"
    >
      {children}
    </section>
  );
}
