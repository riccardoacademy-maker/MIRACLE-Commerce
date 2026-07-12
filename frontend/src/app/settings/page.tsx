'use client';

import { Card, EmptyState } from '@/components/ui';
import { Workspace } from '@/components/workspace';

const settings = [
  ['API URL', process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'],
  ['Theme', 'Black, gold, glassmorphism'],
  ['Visitor tracking', 'Not configured'],
];

export default function Settings() {
  return (
    <Workspace title="Settings" subtitle="Transparent runtime settings. Nothing is faked or displayed as configured until it exists.">
      <Card>
        <div className="grid gap-4 md:grid-cols-3">
          {settings.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-white/5 p-4">
              <p className="text-sm text-white/45">{label}</p>
              <p className="mt-2 font-semibold text-gold">{value}</p>
            </div>
          ))}
        </div>
      </Card>
      <div className="mt-6">
        <EmptyState title="No synthetic settings" body="Store, product and payment settings are edited in their real dedicated sections." />
      </div>
    </Workspace>
  );
}
