'use client';

import { Card, EmptyState } from '@/components/ui';
import { Workspace } from '@/components/workspace';

const channels = [
  { title: 'Setup guidance', body: 'Follow the README flow: create a store, add products, publish and test checkout.' },
  { title: 'Operational support', body: 'Use payment details and order pages to contact customers after checkout.' },
  { title: 'Production readiness', body: 'Before launch, configure production secrets, CORS origins and a persistent database.' },
];

export default function Support() {
  return (
    <Workspace title="Support" subtitle="Operational guidance for running MIRACLE Commerce with real store, product and order workflows.">
      <section className="grid gap-4 lg:grid-cols-3">
        {channels.map((channel) => (
          <Card key={channel.title}>
            <h2 className="text-xl font-bold text-gold">{channel.title}</h2>
            <p className="mt-3 text-white/60">{channel.body}</p>
          </Card>
        ))}
      </section>
      <div className="mt-6">
        <EmptyState title="No ticketing system configured" body="Support tickets are not simulated. Connect a real helpdesk provider before showing ticket metrics." />
      </div>
    </Workspace>
  );
}
