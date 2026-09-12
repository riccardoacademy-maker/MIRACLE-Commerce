import postgres from "postgres";
import crypto from "node:crypto";
let client:ReturnType<typeof postgres>|null=null;
export const hasDatabase=()=>Boolean(process.env.DATABASE_URL);
export function db(){
  if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL non configurato");
  if(!client)client=postgres(process.env.DATABASE_URL,{ssl:process.env.DATABASE_URL.includes("localhost")?false:"require",max:3,idle_timeout:20});
  return client;
}
export async function ensureSchema(){
  const sql=db();
  await sql`create table if not exists users(id text primary key,email text unique not null,name text not null,password_hash text not null,role text not null default 'user',status text not null default 'active',monthly_limit integer not null default 300,usage_month text not null default '',usage_count integer not null default 0,created_at timestamptz not null default now())`;
  await sql`create table if not exists activities(id text primary key,user_id text not null,kind text not null,title text not null,created_at timestamptz not null default now())`;
  await sql`create table if not exists workflows(id text primary key,user_id text not null,name text not null,steps_json text not null,created_at timestamptz not null default now())`;
}
export async function listUsers(){await ensureSchema();return db()`select id,email,name,role,status,monthly_limit,usage_month,usage_count,created_at from users order by created_at desc`}
export async function getUserByEmail(email:string){await ensureSchema();const r=await db()`select * from users where lower(email)=lower(${email}) limit 1`;return r[0]||null}
export async function getUserById(id:string){await ensureSchema();const r=await db()`select id,email,name,role,status,monthly_limit,usage_month,usage_count,created_at from users where id=${id} limit 1`;return r[0]||null}
export async function createUser(i:{email:string;name:string;passwordHash:string;role?:string;monthlyLimit?:number}){
  await ensureSchema();const id=crypto.randomUUID();
  await db()`insert into users(id,email,name,password_hash,role,status,monthly_limit) values(${id},${i.email.trim().toLowerCase()},${i.name.trim()},${i.passwordHash},${i.role||"user"},'active',${i.monthlyLimit||300})`;
  return id;
}
export async function updateUser(i:{id:string;status?:string;monthlyLimit?:number;passwordHash?:string}){
  await ensureSchema();const sql=db();
  if(typeof i.status==="string")await sql`update users set status=${i.status} where id=${i.id}`;
  if(typeof i.monthlyLimit==="number")await sql`update users set monthly_limit=${i.monthlyLimit} where id=${i.id}`;
  if(i.passwordHash)await sql`update users set password_hash=${i.passwordHash} where id=${i.id}`;
}
function monthKey(){const d=new Date();return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}`}
export async function consumeUsage(userId:string){
  await ensureSchema();const u=await getUserById(userId);if(!u)throw new Error("Utente non trovato");if(u.status!=="active")throw new Error("Account disattivato");
  const month=monthKey();let count=Number(u.usage_count||0);if(u.usage_month!==month){count=0;await db()`update users set usage_month=${month},usage_count=0 where id=${userId}`}
  const limit=Number(u.monthly_limit||0);if(limit>0&&count>=limit)throw new Error("Limite mensile raggiunto");
  await db()`update users set usage_count=usage_count+1 where id=${userId}`;return {used:count+1,limit};
}
export async function logActivity(userId:string,kind:string,title:string){
  if(!hasDatabase()||userId==="env-admin")return;try{await ensureSchema();await db()`insert into activities(id,user_id,kind,title) values(${crypto.randomUUID()},${userId},${kind},${title.slice(0,180)})`}catch{}
}
export async function recentActivity(userId:string){if(!hasDatabase()||userId==="env-admin")return [];await ensureSchema();return db()`select id,kind,title,created_at from activities where user_id=${userId} order by created_at desc limit 20`}
export async function saveWorkflow(userId:string,name:string,steps:string[]){await ensureSchema();const id=crypto.randomUUID();await db()`insert into workflows(id,user_id,name,steps_json) values(${id},${userId},${name},${JSON.stringify(steps)})`;return id}
export async function listWorkflows(userId:string){await ensureSchema();return db()`select id,name,steps_json,created_at from workflows where user_id=${userId} order by created_at desc`}
export async function getWorkflow(userId:string,id:string){await ensureSchema();const r=await db()`select * from workflows where id=${id} and user_id=${userId} limit 1`;return r[0]||null}
