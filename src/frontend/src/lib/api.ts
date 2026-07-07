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

// ─── Tagihan ─────────────────────────────────────────
export interface Tagihan {
  id: number;
  wargaId: number;
  wargaNama: string;
  wargaNoRumah: string | null;
  bulan: string;
  jumlahFix: number;
  jumlahTambahan: number;
  jumlahTotal: number;
  sisa: number;
  status: string;
  createdAt?: string;
}

export async function getTagihan(params: {
  search?: string;
  bulan?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const q = new URLSearchParams();
  if (params.search) q.set("search", params.search);
  if (params.bulan) q.set("bulan", params.bulan);
  if (params.status) q.set("status", params.status);
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  const r = await fetch(`${BASE}/admin/tagihan?${q}`);
  if (!r.ok) throw new Error("Gagal ambil tagihan");
  return r.json() as Promise<{
    data: Tagihan[];
    total: number;
    page: number;
    limit: number;
  }>;
}

export async function createTagihan(data: {
  warga_id: number;
  bulan: string;
  jumlah_tambahan?: number;
}) {
  const r = await fetch(`${BASE}/admin/tagihan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal simpan" }));
    throw new Error(err.error || "Gagal simpan");
  }
  return r.json();
}

export async function updateTagihan(
  id: number,
  data: { jumlah_tambahan: number }
) {
  const r = await fetch(`${BASE}/admin/tagihan/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal update" }));
    throw new Error(err.error || "Gagal update");
  }
  return r.json();
}

export async function deleteTagihan(id: number) {
  const r = await fetch(`${BASE}/admin/tagihan/${id}`, { method: "DELETE" });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal hapus" }));
    throw new Error(err.error || "Gagal hapus");
  }
}

export async function generateBulkTagihan(bulan: string) {
  const r = await fetch(`${BASE}/admin/tagihan/generate-bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bulan }),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal generate" }));
    throw new Error(err.error || "Gagal generate");
  }
  return r.json() as Promise<{
    ok: boolean;
    created: number;
    skipped: number;
    bulan: string;
    iuran_fix: number;
  }>;
}

// ─── Pembayaran ───────────────────────────────────────
export interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlahBayar: number;
  sisaSetelah: number;
  metode: string;
  keterangan: string;
  adminId: number;
  paidAt: string;
  tagihanBulan: string;
  wargaNama: string;
  wargaNoRumah: string | null;
  tagihanJumlahFix: number;
  tagihanJumlahTambahan: number;
}

export async function getPembayaran(params: {
  tagihan_id?: number;
  warga_id?: number;
  metode?: string;
  bulan?: string;
  page?: number;
  limit?: number;
}) {
  const q = new URLSearchParams();
  if (params.tagihan_id) q.set("tagihan_id", String(params.tagihan_id));
  if (params.warga_id) q.set("warga_id", String(params.warga_id));
  if (params.metode) q.set("metode", params.metode);
  if (params.bulan) q.set("bulan", params.bulan);
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  const r = await fetch(`${BASE}/admin/pembayaran?${q}`);
  if (!r.ok) throw new Error("Gagal ambil histori");
  return r.json() as Promise<{
    data: Pembayaran[];
    total: number;
    page: number;
    limit: number;
  }>;
}

export async function createPembayaran(data: {
  tagihan_id: number;
  jumlah_bayar: number;
  metode?: string;
  keterangan?: string;
}) {
  const r = await fetch(`${BASE}/admin/pembayaran`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal bayar" }));
    throw new Error(err.error || "Gagal bayar");
  }
  return r.json();
}

export interface BulkPembayaranItem {
  tagihan_id: number;
  jumlah_bayar: number;
  metode?: string;
  keterangan?: string;
}

export async function createBulkPembayaran(items: BulkPembayaranItem[]) {
  const r = await fetch(`${BASE}/admin/pembayaran/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pembayaran: items }),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal bayar bulk" }));
    throw new Error(err.error || "Gagal bayar bulk");
  }
  return r.json();
}

// ─── Dashboard ─────────────────────────────────────────
export interface DashboardData {
  totalWarga: number;
  iuranBulanIni: { lunas: number; angsuran: number; belum: number };
  totalKas: number;
  totalTunggakan: number;
  chartData: { bulan: string; total: number }[];
}

export async function getDashboard(): Promise<DashboardData> {
  const r = await fetch(`${BASE}/admin/dashboard`);
  if (!r.ok) throw new Error("Gagal ambil dashboard");
  return r.json();
}

// ─── Rekap ──────────────────────────────────────────
export interface RekapItem {
  id: number;
  jumlahBayar: number;
  sisaSetelah: number;
  metode: string;
  keterangan: string;
  adminId: number;
  adminNama: string;
  paidAt: string;
  tagihanId: number;
  bulan: string;
  jumlahFix: number;
  jumlahTambahan: number;
  wargaId: number;
  wargaNama: string;
  wargaNoRumah: string | null;
  wargaNoKK: string | null;
}

export async function getRekap(params: {
  bulan?: string;
  tahun?: string;
  start?: string;
  end?: string;
  page?: number;
  limit?: number;
}) {
  const q = new URLSearchParams();
  if (params.bulan) q.set("bulan", params.bulan);
  if (params.tahun) q.set("tahun", params.tahun);
  if (params.start) q.set("start", params.start);
  if (params.end) q.set("end", params.end);
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  const r = await fetch(`${BASE}/admin/rekap?${q}`);
  if (!r.ok) throw new Error("Gagal ambil rekap");
  return r.json() as Promise<{ data: RekapItem[]; total: number; totalPemasukan: number; page: number; limit: number }>;
}

export async function exportRekapCSV(params: { bulan?: string; tahun?: string; start?: string; end?: string }) {
  const q = new URLSearchParams();
  if (params.bulan) q.set("bulan", params.bulan);
  if (params.tahun) q.set("tahun", params.tahun);
  if (params.start) q.set("start", params.start);
  if (params.end) q.set("end", params.end);
  const r = await fetch(`${BASE}/admin/rekap/export?${q}`);
  if (!r.ok) throw new Error("Gagal export CSV");
  const blob = await r.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rekap-keuangan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Pengumuman ─────────────────────────────────────
export interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export async function getPengumuman(page = 1, limit = 20) {
  const r = await fetch(`${BASE}/admin/pengumuman?page=${page}&limit=${limit}`);
  if (!r.ok) throw new Error("Gagal ambil pengumuman");
  return r.json() as Promise<{ data: Pengumuman[]; total: number; page: number; limit: number }>;
}

export async function getPengumumanDetail(id: number) {
  const r = await fetch(`${BASE}/admin/pengumuman/${id}`);
  if (!r.ok) throw new Error("Not found");
  return r.json() as Promise<Pengumuman>;
}

export async function createPengumuman(data: { judul: string; isi: string; status?: string }) {
  const r = await fetch(`${BASE}/admin/pengumuman`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw new Error("Gagal simpan");
  return r.json();
}

export async function updatePengumuman(id: number, data: { judul?: string; isi?: string; status?: string }) {
  const r = await fetch(`${BASE}/admin/pengumuman/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw new Error("Gagal update");
  return r.json();
}

export async function deletePengumuman(id: number) {
  const r = await fetch(`${BASE}/admin/pengumuman/${id}`, { method: "DELETE" });
  if (!r.ok) throw new Error("Gagal hapus");
}

// ─── Admin Users ─────────────────────────────────────
export interface AdminUserFull {
  id: number;
  username: string;
  nama: string;
  role: string;
  created_at: string;
  last_login: string | null;
}

export async function getUsers() {
  const r = await fetch(`${BASE}/admin/users`);
  if (!r.ok) throw new Error("Gagal ambil users");
  return r.json() as Promise<{ data: AdminUserFull[] }>;
}

export async function createUser(data: { username: string; nama: string; password: string; role?: string }) {
  const r = await fetch(`${BASE}/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal simpan" }));
    throw new Error(err.error || "Gagal simpan");
  }
  return r.json();
}

export async function updateUser(id: number, data: { nama?: string; password?: string; role?: string }) {
  const r = await fetch(`${BASE}/admin/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw new Error("Gagal update");
  return r.json();
}

export async function deleteUser(id: number) {
  const r = await fetch(`${BASE}/admin/users/${id}`, { method: "DELETE" });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal hapus" }));
    throw new Error(err.error || "Gagal hapus");
  }
}

// ─── Publik ──────────────────────────────────────────
export interface PengumumanPublik {
  id: number; judul: string; isi: string; status: string; created_at: string; updated_at: string;
}

export async function getPengumumanPublik(page = 1, limit = 10) {
  const r = await fetch(`${BASE}/pengumuman?page=${page}&limit=${limit}`);
  if (!r.ok) throw new Error("Gagal ambil pengumuman");
  return r.json() as Promise<{ data: PengumumanPublik[]; total: number; page: number; limit: number }>;
}

export async function getPengumumanPublikDetail(id: number) {
  const r = await fetch(`${BASE}/pengumuman/${id}`);
  if (!r.ok) throw new Error("Pengumuman tidak ditemukan");
  return r.json() as Promise<PengumumanPublik>;
}

export interface SettingPublik { nama_rt: string; alamat: string; rt_kontak: string; rt_tagline: string; }

export async function getSettingPublik() {
  const r = await fetch(`${BASE}/setting/publik`);
  return r.json() as Promise<{ data: SettingPublik }>;
}

export interface WargaCek { id: number; nama: string; no_rumah: string; nik: string | null; alamat: string | null; }
export interface TagihanCek {
  id: number; warga_id: number; bulan: string; jumlah_fix: number; jumlah_tambahan: number;
  sisa: number; status: string; warga_nama: string; no_rumah: string;
}
export interface PembayaranCek {
  id: number; tagihan_id: number; jumlah_bayar: number; sisa_setelah: number;
  metode: string; paid_at: string; bulan: string;
}

export async function cekIuran(nama: string, no_rumah: string) {
  const r = await fetch(`${BASE}/cek-iuran`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nama, no_rumah }),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error: "Gagal cek iuran" }));
    throw new Error(err.error || "Gagal cek iuran");
  }
  return r.json() as Promise<{ warga: WargaCek[]; tagihan: TagihanCek[]; pembayaran: PembayaranCek[] }>;
}
