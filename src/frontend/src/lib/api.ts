const BASE = '/api';

export interface AdminUser {
  id: number;
  nama: string;
  username: string;
  role: string;
}

export interface Warga {
  id: number;
  nama: string;
  nik: string | null;
  no_kk: string | null;
  no_rumah: string | null;
  no_telp: string | null;
  alamat: string | null;
  created_at?: string;
}

export interface Setting {
  [key: string]: string;
}

// ─── Auth ──────────────────────────────────────────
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

// ─── Setting ───────────────────────────────────────
export async function getSetting(): Promise<Setting> {
  const r = await fetch(`${BASE}/admin/setting`);
  if (!r.ok) throw new Error('Gagal ambil setting');
  const d = await r.json();
  return d.data;
}

export async function saveSetting(data: Setting): Promise<void> {
  const r = await fetch(`${BASE}/admin/setting`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  });
  if (!r.ok) throw new Error('Gagal simpan setting');
}

// ─── Warga ──────────────────────────────────────────
export async function getWarga(params: { search?: string; page?: number; limit?: number }) {
  const q = new URLSearchParams();
  if (params.search) q.set('search', params.search);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const r = await fetch(`${BASE}/admin/warga?${q}`);
  if (!r.ok) throw new Error('Gagal ambil data warga');
  return r.json() as Promise<{ data: Warga[]; total: number; page: number; limit: number }>;
}

export async function createWarga(data: Partial<Warga>): Promise<Warga> {
  const r = await fetch(`${BASE}/admin/warga`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: 'Gagal simpan' }));
    throw new Error(err.error || 'Gagal simpan');
  }
  const d = await r.json();
  return d.warga;
}

export async function updateWarga(id: number, data: Partial<Warga>): Promise<Warga> {
  const r = await fetch(`${BASE}/admin/warga/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: 'Gagal update' }));
    throw new Error(err.error || 'Gagal update');
  }
  const d = await r.json();
  return d.warga;
}

export async function deleteWarga(id: number): Promise<void> {
  const r = await fetch(`${BASE}/admin/warga/${id}`, { method: 'DELETE' });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: 'Gagal hapus' }));
    throw new Error(err.error || 'Gagal hapus');
  }
}

// ─── Dashboard stats ──────────────────────────────
export async function getStats() {
  const r = await fetch(`${BASE}`);
  if (!r.ok) return null;
  return r.json();
}
