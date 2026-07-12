'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Card, EmptyState, Field } from '@/components/ui';
import { StatusPill, Workspace } from '@/components/workspace';
import { api } from '@/lib/api';
import type { Store } from '@/lib/types';

type StoreForm = {
  name: string;
  slug: string;
  slogan: string;
  logo: string;
  colors: string;
  language: string;
  default_currency: string;
  email: string;
  whatsapp: string;
  iban: string;
  account_name: string;
};

const defaults: Partial<StoreForm> = {
  colors: 'black,gold',
  language: 'en',
  default_currency: 'EUR',
  logo: 'MIRACLE',
};

export default function Stores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const { register, handleSubmit, reset } = useForm<StoreForm>({ defaultValues: defaults });

  async function loadStores() {
    setStores(await api<Store[]>('/stores'));
  }

  useEffect(() => {
    loadStores().catch(console.error);
  }, []);

  async function submit(values: StoreForm) {
    if (editingId) {
      await api<Store>(`/stores/${editingId}`, { method: 'PATCH', body: JSON.stringify(values) });
      setNotice('Store updated.');
      setEditingId(null);
    } else {
      await api<Store>('/stores', { method: 'POST', body: JSON.stringify({ ...values, published: true }) });
      setNotice('Store created and public URL generated.');
    }
    reset(defaults);
    await loadStores();
  }

  async function toggle(store: Store) {
    await api<Store>(`/stores/${store.id}`, { method: 'PATCH', body: JSON.stringify({ published: !store.published }) });
    setNotice(store.published ? 'Store hidden from public listing.' : 'Store published again.');
    await loadStores();
  }

  function edit(store: Store) {
    setEditingId(store.id);
    reset({
      name: store.name,
      slug: store.slug,
      slogan: store.slogan,
      logo: store.logo,
      colors: store.colors,
      language: store.language,
      default_currency: store.default_currency,
      email: store.email,
      whatsapp: store.whatsapp,
      iban: store.iban,
      account_name: store.account_name,
    });
  }

  return (
    <Workspace title="Stores" subtitle="Create real storefronts, publish them, and open their separated public URLs.">
      <Card>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gold">{editingId ? 'Edit store' : 'Create store'}</h2>
            <p className="text-white/50">Every saved store receives a public `/store/slug` page.</p>
          </div>
          {notice && <span className="rounded-full bg-gold/10 px-4 py-2 text-sm text-gold">{notice}</span>}
        </div>
        <form onSubmit={handleSubmit(submit)} className="grid gap-4 md:grid-cols-2">
          <Field {...register('name', { required: true })} placeholder="Store name" />
          <Field {...register('slug', { required: true })} placeholder="URL slug" />
          <Field {...register('slogan', { required: true })} placeholder="Slogan" />
          <Field {...register('logo', { required: true })} placeholder="Logo text or URL" />
          <Field {...register('colors', { required: true })} placeholder="Colors" />
          <Field {...register('language', { required: true })} placeholder="Language" />
          <Field {...register('default_currency', { required: true })} placeholder="Currency" />
          <Field {...register('email', { required: true })} placeholder="Email" />
          <Field {...register('whatsapp', { required: true })} placeholder="WhatsApp" />
          <Field {...register('iban', { required: true })} placeholder="IBAN" />
          <Field {...register('account_name', { required: true })} placeholder="Account holder" />
          <Button className="md:col-span-2">{editingId ? 'Save changes' : 'Create store'}</Button>
        </form>
      </Card>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        {stores.length ? (
          stores.map((store) => (
            <Card key={store.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-bold">{store.name}</h3>
                  <p className="text-white/50">/store/{store.slug} · {store.default_currency} · {store.language}</p>
                </div>
                <StatusPill enabled={store.published} />
              </div>
              <p className="mt-4 text-white/70">{store.slogan}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={`/store/${store.slug}`} target="_blank"><Button>View store</Button></a>
                <Button onClick={() => edit(store)}>Edit</Button>
                <Button onClick={() => toggle(store)}>{store.published ? 'Hide' : 'Publish'}</Button>
              </div>
            </Card>
          ))
        ) : (
          <EmptyState title="No stores created" body="Use the form above to generate a real public ecommerce store." />
        )}
      </section>
    </Workspace>
  );
}
