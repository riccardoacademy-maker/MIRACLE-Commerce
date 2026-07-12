'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Card, EmptyState, Field, TextArea } from '@/components/ui';
import { Workspace } from '@/components/workspace';
import { api, API_URL, mediaUrl } from '@/lib/api';
import type { Product, Store } from '@/lib/types';

type ProductForm = {
  store_id: number;
  title: string;
  description: string;
  category: string;
  images: string;
  price: number;
  cost: number;
  supplier_name: string;
  supplier_link: string;
  variants: string;
  tags: string;
  status: 'active' | 'draft';
};

export default function Products() {
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [notice, setNotice] = useState('');
  const { register, handleSubmit, watch, setValue, reset } = useForm<ProductForm>({
    defaultValues: { status: 'active', images: '' },
  });
  const storeId = watch('store_id');
  const price = Number(watch('price') || 0);
  const cost = Number(watch('cost') || 0);
  const expectedMargin = useMemo(() => Math.max(price - cost, 0), [price, cost]);

  async function load() {
    const loadedStores = await api<Store[]>('/stores');
    setStores(loadedStores);
    const selectedId = Number(storeId || loadedStores[0]?.id);
    if (selectedId) {
      setValue('store_id', selectedId);
      setProducts(await api<Product[]>(`/stores/${selectedId}/products`));
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  useEffect(() => {
    if (storeId) api<Product[]>(`/stores/${storeId}/products`).then(setProducts).catch(console.error);
  }, [storeId]);

  async function upload(file: File) {
    const body = new FormData();
    body.append('file', file);
    const response = await fetch(`${API_URL}/uploads/images`, { method: 'POST', body });
    if (!response.ok) throw new Error(await response.text());
    const data = await response.json() as { url: string };
    setValue('images', data.url);
    setNotice('Image uploaded and attached to the product form.');
  }

  async function submit(values: ProductForm) {
    await api<Product>('/products', {
      method: 'POST',
      body: JSON.stringify({ ...values, store_id: Number(values.store_id), price: Number(values.price), cost: Number(values.cost) }),
    });
    reset({ store_id: Number(values.store_id), status: 'active', images: '' });
    setNotice('Product saved to the selected store.');
    await load();
  }

  return (
    <Workspace title="Products" subtitle="Upload real products manually. Supplier costs stay private and never appear on the public storefront.">
      <Card>
        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold text-gold">Manual product upload</h2>
            <p className="text-white/50">Estimated margin: €{expectedMargin.toFixed(2)}</p>
          </div>
          {notice && <span className="rounded-full bg-gold/10 px-4 py-2 text-sm text-gold">{notice}</span>}
        </div>
        <form onSubmit={handleSubmit(submit)} className="grid gap-4 md:grid-cols-2">
          <select {...register('store_id', { required: true })} className="rounded-2xl border border-gold/20 bg-black/40 p-3">
            {stores.map((store) => <option key={store.id} value={store.id}>{store.name}</option>)}
          </select>
          <Field {...register('title', { required: true })} placeholder="Title" />
          <TextArea {...register('description', { required: true })} placeholder="Description" />
          <Field {...register('category', { required: true })} placeholder="Category" />
          <input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])} className="rounded-2xl border border-gold/20 bg-black/40 p-3" />
          <Field {...register('images')} placeholder="Uploaded image URL" />
          <Field type="number" step="0.01" {...register('price', { required: true })} placeholder="Sale price" />
          <Field type="number" step="0.01" {...register('cost', { required: true })} placeholder="Supplier cost" />
          <Field {...register('supplier_name')} placeholder="Supplier name" />
          <Field {...register('supplier_link')} placeholder="Supplier link" />
          <Field {...register('variants')} placeholder="Variants" />
          <Field {...register('tags')} placeholder="Tags" />
          <select {...register('status')} className="rounded-2xl border border-gold/20 bg-black/40 p-3">
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </select>
          <Button>Add product</Button>
        </form>
      </Card>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        {products.length ? products.map((product) => (
          <Card key={product.id}>
            {product.images && <img src={mediaUrl(product.images.split(',')[0])} alt={product.title} className="mb-4 h-48 w-full rounded-2xl object-cover" />}
            <h3 className="text-xl font-bold">{product.title}</h3>
            <p className="text-white/50">{product.category} · {product.status}</p>
            <p className="mt-2 text-gold">€{product.price.toFixed(2)} · Margin €{product.margin.toFixed(2)}</p>
          </Card>
        )) : <EmptyState title="No products" body="Add manual products and connect them to a store." />}
      </section>
    </Workspace>
  );
}
