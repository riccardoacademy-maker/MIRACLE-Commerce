export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
export async function api<T>(path: string, init: RequestInit = {}) {
  const hasBody = Boolean(init.body);
  const res = await fetch(`${API_URL}${path}`, { ...init, headers: { ...(hasBody ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) }, cache: 'no-store' });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}
export function mediaUrl(path: string) { return path.startsWith('http') ? path : `${API_URL}${path}`; }
