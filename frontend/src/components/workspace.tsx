'use client';

import { ReactNode } from 'react';
import { Sidebar } from '@/components/ui';

export function Workspace({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(214,168,71,.14),transparent_32%),#050505]">
      <Sidebar />
      <main className="min-h-screen flex-1 p-4 md:p-8">
        <header className="mb-8 flex flex-col justify-between gap-4 rounded-[2rem] border border-gold/10 bg-white/[.03] p-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[.3em] text-gold">MIRACLE Commerce</p>
            <h1 className="mt-3 text-4xl font-black text-white md:text-5xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-white/55">{subtitle}</p>
          </div>
          {action}
        </header>
        {children}
      </main>
    </div>
  );
}

export function StatusPill({ enabled }: { enabled: boolean }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${enabled ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-white/50'}`}>
      {enabled ? 'Published' : 'Hidden'}
    </span>
  );
}
