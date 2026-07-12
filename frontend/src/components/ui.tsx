'use client';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';
export function Card({children,className=''}:{children:ReactNode;className?:string}){return <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} whileHover={{y:-3}} className={`glass rounded-3xl p-6 shadow-premium ${className}`}>{children}</motion.div>}
export function Button({children,className='',...props}:React.ButtonHTMLAttributes<HTMLButtonElement>){return <button {...props} className={`rounded-2xl px-5 py-3 font-semibold text-black gold-gradient transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}>{children}</button>}
export function EmptyState({title,body}:{title:string;body:string}){return <div className="rounded-3xl border border-dashed border-gold/20 p-8 text-center"><h3 className="text-xl font-bold text-gold">{title}</h3><p className="mt-2 text-white/50">{body}</p></div>}
export function Field(props:React.InputHTMLAttributes<HTMLInputElement>){return <input {...props} className={`w-full rounded-2xl border border-gold/20 bg-black/40 p-3 outline-none focus:border-gold ${props.className||''}`}/>}
export function TextArea(props:React.TextareaHTMLAttributes<HTMLTextAreaElement>){return <textarea {...props} className={`w-full rounded-2xl border border-gold/20 bg-black/40 p-3 outline-none focus:border-gold ${props.className||''}`}/>}
export const nav=['Dashboard','Products','Stores','Orders','Analytics','Payments','Settings','Support'];
export function Sidebar(){return <aside className="hidden min-h-screen w-72 border-r border-gold/10 bg-black/60 p-6 lg:block"><div className="mb-10 text-2xl font-black tracking-widest text-gold">MIRACLE</div><nav className="space-y-2">{nav.map(n=><a key={n} href={n==='Dashboard'?'/dashboard':`/${n.toLowerCase()}`} className="block rounded-2xl px-4 py-3 text-sm text-white/70 transition hover:bg-gold/10 hover:text-gold">{n}</a>)}</nav></aside>}
