const BASE = '/api';

export interface AdminUser {
  id: number;
  nama: string;
  username: string;
  role: string;
}

export async function login(username: string, password: string): Promise<{ admin: AdminUser }> {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: 'Login gagal' }));
    throw new Error(err.error || 'Login gagal');
  }
  return r.json();
}

export async function logout(): Promise<void> {
  await fetch(`${BASE}/auth/logout`, { method: 'POST' });
}

export async function getMe(): Promise<AdminUser | null> {
  const r = await fetch(`${BASE}/auth/me`);
  if (!r.ok) return null;
  const data = await r.json();
  return data.admin;
}
