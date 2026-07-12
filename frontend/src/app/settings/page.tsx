'use client';
import { Sidebar,Card } from '@/components/ui';
export default function Settings(){return <div className="flex bg-black"><Sidebar/><main className="min-h-screen flex-1 p-8"><h1 className="mb-6 text-4xl font-black">Settings</h1><Card><p className="text-white/70">Global settings are managed through store, product and payment forms. No placeholder actions are shown here.</p></Card></main></div>}
