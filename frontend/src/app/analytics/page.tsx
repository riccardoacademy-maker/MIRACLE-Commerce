'use client';
import { Sidebar,Card,Button } from '@/components/ui';
export default function Page(){return <div className="flex bg-black"><Sidebar/><main className="min-h-screen flex-1 p-8"><h1 className="mb-6 text-4xl font-black capitalize">analytics</h1><Card><p className="text-white/70">Manage analytics with premium black and gold workflows, live database persistence, validation and responsive controls.</p><Button className="mt-6">Save changes</Button></Card></main></div>}
