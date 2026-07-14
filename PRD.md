# PRD: Beranda_RT

> **Portal Manajemen RT Digital** — mengelola data warga, iuran, pengumuman, dan keuangan RT secara terpusat.
> Domain: `disnakersmg.web.id` (via Cloudflare Tunnel)

---

## Daftar Isi

- [1. Tujuan](#1-tujuan)
- [2. Tech Stack](#2-tech-stack)
- [3. Role & Hak Akses](#3-role--hak-akses)
- [4. Fitur Detail](#4-fitur-detail)
- [5. Struktur Project](#5-struktur-project)
- [6. Data Model](#6-data-model)
- [7. API Routes](#7-api-routes)
- [8. Seeder](#8-seeder)
- [9. Rate Limiter](#9-rate-limiter)
- [10. Docker](#10-docker)
- [11. Tahapan (Phases)](#11-tahapan-phases)
- [12. Open Questions (Resolved)](#12-open-questions-resolved)

---

## 1. Tujuan

Sistem informasi RT berbasis web yang memudahkan dua sisi pengguna:

- **Warga (Publik)** — melihat pengumuman dan mengecek tagihan iuran bulanan cukup dengan nama + nomor rumah.
- **Admin (Login)** — mengelola data warga, tagihan iuran, pembayaran, rekap keuangan, dan pengumuman dari satu dashboard.

Terdapat 3 peran admin: **Admin**, **Pak RT**, dan **Bendahara RT** dengan hak akses berbeda.

---

## 2. Tech Stack

| Layer | Pilihan | Alasan |
|---|---|---|
| Runtime | **Bun** | All-in-one: runtime, package manager, test runner, TypeScript compiler |
| Backend Framework | **Hono** | Ringan, Bun-native, mature (v4), multi-runtime, type-safe |
| ORM | **Drizzle ORM** | Type-safe, migrasi native, zero-config untuk SQLite |
| Database | **SQLite** (via `bun:sqlite`) | Zero dependency, backup cukup copy 1 file, tidak perlu container DB terpisah |
| Frontend | **React + Vite** | Standar industri, HMR cepat |
| Styling | **Tailwind CSS** | Utility-first, responsive out-of-the-box |
| Icons | **lucide-react** | Ringan, koleksi icon lengkap, tree-shakeable |
| Auth | **Username + password**, JWT httpOnly cookie | Sederhana dulu, upgrade ke email nanti |
| Password Hashing | **`Bun.password`** (bcrypt) | Built-in Bun, tidak perlu dependency tambahan |
| Grafik | **Chart.js** (via `react-chartjs-2`) | Ringan, cukup untuk laporan keuangan RT |
| Rate Limiter | **Manual in-memory** (Map-based) | Tidak perlu Redis/DB, cukup untuk skala RT |
| Container | **Docker** (multi-stage) | Build frontend + backend dalam 1 image |
| Deploy | **docker-compose** + **Cloudflare Tunnel** | Single container, SQLite persist via volume |

---

## 3. Role & Hak Akses

| Fitur | Admin | Pak RT | Bendahara RT |
|---|---|---|---|
| Kelola Warga (CRUD) | ✅ Full | ✅ Full | 👁 View only |
| Kelola Tagihan (CRUD) | ✅ Full | 👁 View only | ✅ Full |
| Input Pembayaran | ✅ | ❌ | ✅ |
| Tagihan Tambahan (CRUD) | ✅ Full | 👁 View only | ✅ Full |
| Rekap Keuangan | ✅ View | ✅ View | ✅ View |
| Pengumuman (CRUD) | ✅ Full | ✅ Full | 👁 View only |
| Kelola Admin/User | ✅ Full | ❌ | ❌ |
| Setting RT | ✅ Full | ❌ | ❌ |
| Export Data (CSV) | ✅ | ✅ | ✅ |

---

## 4. Fitur Detail

### 4.1 Halaman Publik (Tanpa Login)

| Halaman | Deskripsi |
|---|---|
| **Beranda** (`/`) | Hero section + informasi RT + link cepat (pengumuman, cek iuran, tentang RT) |
| **Pengumuman** (`/pengumuman`) | Daftar pengumuman dari admin, diurutkan berdasarkan tanggal, pagination |
| **Detail Pengumuman** (`/pengumuman/:id`) | Isi pengumuman lengkap |
| **Cek Iuran** (`/cek-iuran`) | Form input Nama + No Rumah → menampilkan status tagihan per bulan dan histori pembayaran |
| **Tentang RT** (`/tentang`) | Profil RT (dinamis dari tabel setting), struktur kepengurusan, kontak |

### 4.2 Dashboard Admin (Login Wajib)

#### Dashboard Utama (`/admin`)
- Kartu statistik: total warga, iuran bulan berjalan (lunas/angsuran/belum), total kas, total tunggakan
- Grafik iuran bulan berjalan (Chart.js)

#### Manajemen Warga (`/admin/warga`)
- Tabel data warga: nama, alamat, no rumah, no telp, email
- Pencarian + filter: nama / alamat / no rumah
- CRUD via modal form dengan validasi input
- Pagination (data per halaman)

#### Manajemen Tagihan (`/admin/tagihan`)
Tagihan iuran terdiri dari **2 komponen** per bulan:

| Komponen | Sumber | Bersifat |
|---|---|---|
| **Iuran Tetap (Fix)** | Default dari tabel setting (`iuran_fix`) | Sama untuk semua warga (snapshot saat generate) |
| **Tagihan Tambahan** | Input manual per tagihan | Variabel, opsional per bulan atau per warga |

Alur:

1. **Generate Bulk** — satu klik generate tagihan bulan ini untuk semua warga
   - Ambil `jumlah_fix` dari tabel `setting`
   - Buat 1 record `tagihan` per warga dengan `jumlah_tambahan = 0`
   - Admin bisa edit `jumlah_tambahan` per tagihan setelah generate
2. **Filter** — berdasarkan bulan/tahun, status (belum/angsuran/lunas), warga
3. **Edit Individual** — ubah `jumlah_tambahan`, ubah `jumlah_fix`
4. **Hapus Tagihan** — hanya jika belum ada pembayaran

#### Pembayaran (`/admin/pembayaran`)

| Fitur | Cara Kerja |
|---|---|
| **Bayar Normal** | Pilih warga → pilih tagihan → input jumlah bayar + metode (tunai/transfer) |
| **Bayar Parsial** | Bayar sebagian dari total tagihan. Sisa otomatis terhitung. Status tagihan → `angsuran` |
| **Bayar Multi-Bulan** | Checklist beberapa bulan sekaligus (misal 12 bulan langsung). Submit 1x → backend loop create N pembayaran |
| **Riwayat per Warga** | Tabel timeline pembayaran + detail (dibayar oleh admin siapa, kapan) |
| **Validasi** | `jumlah_bayar` tidak boleh melebihi `sisa` tagihan (kecuali bayar multi-bulan: jumlah total tidak boleh melebihi total sisa semua tagihan yang dipilih) |

#### Rekap Keuangan (`/admin/rekap`)
- Total pemasukan per bulan / per tahun
- Filter rentang tanggal
- Daftar transaksi: nama warga, bulan, jumlah, metode, admin pencatat, tanggal
- **Export CSV** — download rekap untuk periode tertentu

#### Pengumuman (`/admin/pengumuman`)
- CRUD pengumuman: judul, isi
- Status: **draft** (hanya terlihat di admin) / **published** (tampil di halaman publik)
- Diurutkan berdasarkan tanggal publish

#### Manajemen Admin (`/admin/users`)
- Tabel admin: nama, email, role, last login
- Tambah admin baru, hapus admin, ganti role
- Proteksi: tidak bisa menghapus admin terakhir

#### Setting RT (`/admin/setting`)
Form untuk mengupdate konfigurasi:

| Key | Default | Fungsi |
|---|---|---|
| `rt_nama` | `RT 01 / RW 01` | Nama RT (tampil di beranda) |
| `rt_alamat` | `""` | Alamat kantor RT |
| `rt_kontak` | `""` | Nomor kontak / WhatsApp |
| `iuran_fix` | `50000` | Jumlah iuran tetap bulanan (rupiah) |
| `no_rekening` | `""` | Nomor rekening kas RT (opsional) |

---

## 5. Struktur Project

```
Beranda_RT/
├── src/
│   ├── backend/
│   │   ├── db/
│   │   │   ├── schema.ts          # Drizzle schema definitions
│   │   │   ├── index.ts            # DB connection + init
│   │   │   └── migrations/         # Auto-generated by Drizzle
│   │   ├── routes/
│   │   │   ├── publik.ts           # Endpoints publik (cek iuran, pengumuman publik)
│   │   │   ├── auth.ts             # Login, logout, me
│   │   │   ├── dashboard.ts        # Stats dashboard
│   │   │   ├── warga.ts            # CRUD warga
│   │   │   ├── tagihan.ts          # CRUD tagihan + bulk generate
│   │   │   ├── pembayaran.ts       # Catat pembayaran (single + bulk)
│   │   │   ├── rekap.ts            # Rekap + export CSV
│   │   │   ├── pengumuman.ts       # CRUD pengumuman
│   │   │   ├── admin.ts            # Manajemen admin
│   │   │   └── setting.ts          # Setting RT
│   │   ├── middleware/
│   │   │   ├── auth.ts             # JWT verify + role guard
│   │   │   └── rate-limit.ts       # Rate limiter in-memory
│   │   ├── seeder.ts               # Seed admin default + setting default
│   │   └── index.ts                # Hono entry point + static serve + SPA fallback
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── pages/              # Per-page components
│   │   │   │   ├── publik/         # Beranda, Pengumuman, CekIuran, Tentang
│   │   │   │   └── admin/          # Dashboard, Warga, Tagihan, dll
│   │   │   ├── components/         # Shared UI components (Table, Modal, dll)
│   │   │   ├── lib/                # API client (fetch wrapper), utils
│   │   │   ├── hooks/              # Custom hooks
│   │   │   └── App.tsx             # Router + layout
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.ts
│   │   └── tsconfig.json
│   └── shared/
│       └── types.ts                # Types shared frontend-backend
├── Dockerfile                       # Multi-stage build
├── docker-compose.yml
├── drizzle.config.ts
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md
```

---

## 6. Data Model

### Entity Relationship

```
┌─────────────┐       ┌─────────────────┐
│   setting   │       │     admin       │
│─────────────│       │─────────────────│
│ key (PK)    │       │ id (PK)         │
│ value       │       │ email (UK)      │
│ updated_at  │       │ nama            │
└─────────────┘       │ password (bcrypt)│
                      │ role            │
┌─────────────┐       │ created_at      │
│   warga     │       │ last_login      │
│─────────────│       └───────┬─────────┘
│ id (PK)     │               │
│ nama        │               │
│ alamat      │               │
│ no_rumah    │               │
│ no_telp     │               │
│ email       │               │
│ created_at  │               │
│ updated_at  │               │
└──────┬──────┘               │
       │ 1                   │
       │                     │
       │ n                   │
┌──────┴──────────┐        │
│    tagihan      │        │
│─────────────────│        │
│ id (PK)         │        │
│ warga_id (FK)   │────────│ n │
│ bulan           │        │   │
│ jumlah_fix      │        │   │
│ jumlah_tambahan │        │   │
│ jumlah_total    │        │   │
│ sisa            │        │   │
│ status          │        │   │
│ created_at      │        │   │
│ updated_at      │        │   │
└──────┬──────────┘        │   │
       │ 1                 │   │
       │                   │   │
       │ n                 │   │
┌──────┴────────────┐      │   │
│   pembayaran      │      │   │
│───────────────────│      │   │
│ id (PK)           │      │   │
│ tagihan_id (FK)   │──────┘   │
│ jumlah_bayar      │          │
│ sisa_setelah      │          │
│ metode            │          │
│ admin_id (FK)     │──────────┘
│ keterangan        │
│ paid_at           │
└───────────────────┘

┌──────────────────┐
│   pengumuman     │
│──────────────────│
│ id (PK)          │
│ judul            │
│ isi              │
│ published        │
│ created_by (FK)──│──── admin
│ created_at       │
│ updated_at       │
└──────────────────┘
```

### DDL

```sql
-- ============================================================
-- TABLE: setting — Konfigurasi RT (key-value)
-- ============================================================
CREATE TABLE setting (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL DEFAULT '',
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- TABLE: warga — Data penduduk RT
-- ============================================================
CREATE TABLE warga (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nama        TEXT NOT NULL,
  alamat      TEXT NOT NULL DEFAULT '',
  no_rumah    TEXT NOT NULL DEFAULT '',
  no_telp     TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- TABLE: admin — Pengguna dashboard
-- ============================================================
CREATE TABLE admin (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  username    TEXT UNIQUE NOT NULL,
  nama        TEXT NOT NULL DEFAULT '',
  password    TEXT NOT NULL,             -- bcrypt hash via Bun.password
  role        TEXT NOT NULL DEFAULT 'admin'
              CHECK(role IN ('admin', 'pak_rt', 'bendahara')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  last_login  TEXT
);

-- ============================================================
-- TABLE: tagihan — Iuran per warga per bulan
-- ============================================================
-- jumlah_total   = jumlah_fix + jumlah_tambahan
-- sisa           = jumlah_total - total_pembayaran
-- status         = 'belum' | 'angsuran' | 'lunas'
-- UNIQUE(warga_id, bulan) — 1 tagihan per warga per bulan
CREATE TABLE tagihan (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  warga_id          INTEGER NOT NULL REFERENCES warga(id),
  bulan             TEXT NOT NULL,        -- format: '2026-07'
  jumlah_fix        INTEGER NOT NULL,     -- iuran tetap (snapshot dari setting)
  jumlah_tambahan   INTEGER NOT NULL DEFAULT 0,  -- tagihan tambahan (opsional)
  jumlah_total      INTEGER NOT NULL,     -- = jumlah_fix + jumlah_tambahan
  sisa              INTEGER NOT NULL,     -- = jumlah_total - total dibayar
  status            TEXT NOT NULL DEFAULT 'belum'
                    CHECK(status IN ('belum', 'angsuran', 'lunas')),
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(warga_id, bulan)
);

-- ============================================================
-- TABLE: pembayaran — Riwayat pembayaran
-- ============================================================
-- 1 pembayaran = bayar 1 tagihan (partial atau full)
-- bayar multi-bulan = N record pembayaran dalam 1 transaksi
CREATE TABLE pembayaran (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  tagihan_id    INTEGER NOT NULL REFERENCES tagihan(id),
  jumlah_bayar  INTEGER NOT NULL,
  sisa_setelah  INTEGER NOT NULL,         -- sisa tagihan SETELAH pembayaran ini
  metode        TEXT NOT NULL CHECK(metode IN ('tunai', 'transfer')),
  admin_id      INTEGER NOT NULL REFERENCES admin(id),
  keterangan    TEXT NOT NULL DEFAULT '',
  paid_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- TABLE: pengumuman — Informasi untuk warga
-- ============================================================
CREATE TABLE pengumuman (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  judul       TEXT NOT NULL,
  isi         TEXT NOT NULL DEFAULT '',
  published   INTEGER NOT NULL DEFAULT 0,  -- 0=draft, 1=published
  created_by  INTEGER NOT NULL REFERENCES admin(id),
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### Index

```sql
CREATE INDEX idx_warga_nama       ON warga(nama);
CREATE INDEX idx_warga_alamat     ON warga(alamat);
CREATE INDEX idx_warga_no_rumah   ON warga(no_rumah);
CREATE INDEX idx_tagihan_bulan    ON tagihan(bulan);
CREATE INDEX idx_tagihan_warga    ON tagihan(warga_id);
CREATE INDEX idx_tagihan_status   ON tagihan(status);
CREATE INDEX idx_pembayaran_tagihan ON pembayaran(tagihan_id);
CREATE INDEX idx_pembayaran_admin ON pembayaran(admin_id);
CREATE INDEX idx_pengumuman_published ON pengumuman(published);
```

### Trigger (Logic Level)

Untuk menjaga konsistensi data `tagihan.sisa` dan `tagihan.status`, update dilakukan di **service layer** (bukan SQL trigger) setiap kali ada pembayaran baru:

```
Fungsi: catatPembayaran(tagihan_id, jumlah_bayar, ...)
→ INSERT pembayaran
→ UPDATE tagihan SET sisa = sisa - jumlah_bayar
→ UPDATE tagihan SET status =
    - 'lunas'     jika sisa <= 0
    - 'angsuran'  jika sisa > 0 DAN ada pembayaran sebelumnya
    - tetap       jika sisa == jumlah_total (belum)
```

---

## 7. API Routes

### 7.1 Publik (Rate Limited: 10 req/menit per IP)

| Method | Path | Deskripsi | Request / Response |
|---|---|---|---|---|
| GET | `/api` | Data utama beranda publik | → `{total_warga, total_kk, pemasukan_bulan_ini, pengeluaran_bulan_ini, saldo_bulan_ini}` |
| GET | `/api/pengumuman` | Daftar pengumuman published | Query: `?page=1&limit=10` → `{data: [], total: N}` |
| GET | `/api/pengumuman/{id}` | Detail pengumuman | → `{id, judul, isi, created_at}` |
| POST | `/api/cek-iuran` | Cek tagihan warga | Body: `{nama, no_rumah}` → `{warga, tagihan: [], histori: []}` |

### 7.2 Auth

| Method | Path | Deskripsi |
|---|---|---|
| POST | `/api/auth/login` | Login (username + password) → set JWT httpOnly cookie |
| POST | `/api/auth/logout` | Hapus cookie |
| GET | `/api/auth/me` | Cek session → `{admin: {id, nama, username, role}}` atau 401 |

### 7.3 Admin (JWT Required + Role Guard)

Semua endpoint di bawah prefix `/api/admin/`, memerlukan header `Cookie: token=<jwt>`. Role guard di middleware.

#### Dashboard
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/dashboard` | Stats: total warga, iuran bulan ini (lunas/angsuran/belum), total kas, tunggakan |

#### Warga
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/warga` | List warga (query: `?q=&page=&limit=`) |
| POST | `/api/admin/warga` | Tambah warga |
| PUT | `/api/admin/warga/{id}` | Edit warga |
| DELETE | `/api/admin/warga/{id}` | Hapus warga |

#### Tagihan
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/tagihan` | List tagihan (query: `?bulan=&status=&warga_id=&page=&limit=`) |
| POST | `/api/admin/tagihan` | Tambah tagihan individu |
| PUT | `/api/admin/tagihan/{id}` | Edit tagihan (ubah jumlah_tambahan, etc) |
| DELETE | `/api/admin/tagihan/{id}` | Hapus tagihan (hanya jika sisa == jumlah_total) |
| POST | `/api/admin/tagihan/generate-bulk` | Generate tagihan bulan ini untuk semua warga |

#### Pembayaran
| Method | Path | Fungsi |
|---|---|---|
| POST | `/api/admin/pembayaran` | Catat bayar 1 tagihan (body: `{tagihan_id, jumlah_bayar, metode, keterangan}`) |
| POST | `/api/admin/pembayaran/bulk` | Catat bayar multi-bulan (body: `{pembayaran: [{tagihan_id, jumlah_bayar, metode, keterangan}]}`) |
| GET | `/api/admin/pembayaran?tagihan_id=` | Riwayat pembayaran suatu tagihan |

#### Rekap
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/rekap` | Rekap keuangan (query: `?bulan=&tahun=&start=&end=&page=&limit=`) |
| GET | `/api/admin/rekap/export` | Download CSV (query: `?bulan=&tahun=&start=&end=`) |

#### Pengumuman
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/pengumuman` | List semua pengumuman (query: `?page=&limit=`) |
| GET | `/api/admin/pengumuman/{id}` | Detail pengumuman |
| POST | `/api/admin/pengumuman` | Tambah pengumuman |
| PUT | `/api/admin/pengumuman/{id}` | Edit pengumuman |
| DELETE | `/api/admin/pengumuman/{id}` | Hapus pengumuman |

#### Admin Management
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/users` | List admin |
| POST | `/api/admin/users` | Tambah admin (body: `{username, nama, password, role}`) |
| PUT | `/api/admin/users/{id}` | Edit admin |
| DELETE | `/api/admin/users/{id}` | Hapus admin (proteksi: tidak bisa hapus diri sendiri / admin terakhir) |

#### Setting
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/setting` | Ambil semua setting |
| PUT | `/api/admin/setting` | Update setting (body: `{key: value, ...}`) |

### 7.4 Frontend SPA Routes

| Path | Halaman | Auth |
|---|---|---|
| `/` | Beranda publik | ❌ |
| `/pengumuman` | Daftar pengumuman | ❌ |
| `/pengumuman/:id` | Detail pengumuman | ❌ |
| `/cek-iuran` | Cek iuran | ❌ |
| `/tentang` | Tentang RT | ❌ |
| `/login` | Halaman login | ❌ |
| `/admin` | Dashboard admin | ✅ Redirect ke `/login` jika belum login |
| `/admin/*` | Semua halaman admin | ✅ |

### 7.5 SPA Fallback

Hono serve file statis dari `src/frontend/dist/`. Pola routing:

```
Request masuk
├─ Path starts with "/api/" → Hono handler (API)
├─ File exists di frontend/dist/ → serve static file (JS, CSS, images)
└─ Otherwise → return index.html (React SPA handle routing)
```

### 7.6 Auth Flow

```
[Browser]                         [Hono Backend]
   │                                    │
   │ POST /api/auth/login               │
   │ {username: "admin", password: "admin"}
   │───────────────────────────────────>│
   │                                    │ Verify pake Bun.password.verify()
   │                                    │ Kalo cocok → sign JWT:
   │                                    │ { sub: id, role: "admin", exp: +7d }
   │ <── Set-Cookie: token=<JWT>        │
   │     httpOnly, Secure, SameSite=Lax │
   │                                    │
   │ GET /api/auth/me                   │
   │ Cookie: token=<JWT>                │
   │───────────────────────────────────>│
   │                                    │ Middleware verify JWT
   │ <── {admin: {id, nama, username,   │
   │       role}}                       │
   │                                    │
   │ Request /api/admin/*               │
   │ Cookie: token=<JWT>                │
   │───────────────────────────────────>│
   │                                    │ Middleware verify JWT
   │                                    │ + role guard (cek role)
   │ <── response                       │
```

**Kenapa httpOnly cookie?**
- Ga bisa dibaca JavaScript → aman dari XSS
- Otomatis dikirim browser tiap request
- Frontend cuma perlu cek `GET /api/auth/me` → 401 = redirect login

**Dependency:**
- `Bun.password.hash()` / `Bun.password.verify()` — built-in Bun
- `@hono/jwt` — sign + verify JWT
- `hono/cookie` — setCookie/getCookie

Implementasi di Hono entry:

```ts
app.use('/*', serveStatic({ root: './src/frontend/dist' }))
app.get('*', (c) => {
  if (c.req.path.startsWith('/api/'))
    return c.json({ error: 'Not found' }, 404)
  return c.html(Bun.file('./src/frontend/dist/index.html').text())
})
```

---

## 8. Seeder

Saat pertama kali aplikasi dijalankan, seeder otomatis mengecek apakah sudah ada admin di database. Jika kosong, buat:

### Admin Default

| Field | Value |
|---|---|
| username | `admin` |
| nama | `Admin RT` |
| password | `admin` (bcrypt hash via `Bun.password.hash`) |
| role | `admin` |

> Password bisa diubah dari dashboard setelah login.

### Setting Default

| key | value |
|---|---|
| `rt_nama` | `RT 01 / RW 01` |
| `rt_alamat` | `""` |
| `rt_kontak` | `""` |
| `iuran_fix` | `50000` |
| `no_rekening` | `""` |

---

## 9. Rate Limiter

**Tujuan:** Mencegah brute force dan abuse pada endpoint publik.

**Pendekatan:** In-memory rate limiter menggunakan `Map<string, {count: number, resetAt: number}>`. Tidak perlu dependency tambahan.

### Konfigurasi

| Endpoint | Maks | Window | Key |
|---|---|---|---|
| `POST /api/cek-iuran` | 10 request | 1 menit | `ip:cek-iuran` |
| `POST /api/auth/login` | 5 request | 1 menit | `ip:login` |

### Implementasi (Middleware Hono)

```ts
// middleware/rate-limit.ts
interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

// Cleanup stale entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of store) {
    if (entry.resetAt < now) store.delete(key)
  }
}, 5 * 60 * 1000)

export function rateLimit(max: number, windowMs: number) {
  return async (c: Context, next: Next) => {
    const ip = c.req.header('x-forwarded-for')?.split(',')[0]?.trim()
             ?? c.req.header('x-real-ip')
             ?? 'unknown'
    const key = `${ip}:${c.req.path}`
    const now = Date.now()
    const entry = store.get(key)

    if (!entry || entry.resetAt < now) {
      store.set(key, { count: 1, resetAt: now + windowMs })
      c.header('X-RateLimit-Remaining', String(max - 1))
      return next()
    }

    if (entry.count >= max) {
      return c.json({
        error: 'Terlalu banyak permintaan. Silakan coba lagi nanti.'
      }, 429)
    }

    entry.count++
    c.header('X-RateLimit-Remaining', String(max - entry.count))
    return next()
  }
}
```

### Penggunaan di Routes

```ts
app.use('/api/cek-iuran', rateLimit(10, 60_000))
app.use('/api/auth/login', rateLimit(5, 60_000))
```

---

## 10. Docker

### Dockerfile (Multi-Stage Build)

```dockerfile
# Stage 1: Build frontend
FROM oven/bun:1 AS frontend
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build:frontend

# Stage 2: Production
FROM oven/bun:1 AS production
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production
COPY --from=frontend /app/src/frontend/dist ./src/frontend/dist
COPY src/backend ./src/backend
COPY drizzle.config.ts tsconfig.json ./

EXPOSE 3000
CMD ["bun", "run", "src/backend/index.ts"]
```

### docker-compose.yml

```yaml
services:
  beranda-rt:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data        # Persist SQLite database
    restart: unless-stopped
    # No env vars needed — admin hardcoded, setting bisa diubah dari dashboard
```

---

## 11. Tahapan (Phases)

| Phase | Isi | Estimasi |
|---|---|---|
| **P1** | **Setup Project** — Bun + Hono + Drizzle + SQLite + React Vite + Tailwind + Dockerfile + docker-compose + struktur folder + seeder + SPA fallback | 1 hari |
| **P2** | **Auth** — Login page, JWT middleware, role guard middleware, logout, protected routes di React | 1 hari |
| **P3** | **Setting + Warga** — CRUD setting RT, CRUD warga, tabel warga di admin, search + pagination | 2 hari |
| **P4** | **Tagihan + Pembayaran** — Generate bulk, CRUD tagihan, tagihan tambahan, pembayaran single + parsial + multi-bulan, histori | 3 hari |
| **P5** | **Rekap Keuangan** — Tabel rekap, filter, grafik Chart.js, export CSV | 1 hari |
| **P6** | **Pengumuman** — CRUD pengumuman, published/draft, permission checks semua route | 1 hari |
| **P7** | **Halaman Publik** — Beranda, Pengumuman list + detail, Cek Iuran (form + result), Tentang RT | 2 hari |
| **P8** | **Polish** — Error handling global, loading state, confirm dialog hapus, toast notifikasi, UI refinements, responsive | 1 hari |
| **P9** | **Deploy** — Testing final, Docker image, deploy via docker-compose, Cloudflare Tunnel setup, dokumentasi README | 1 hari |

**Total estimasi: 13 hari kerja**

---

## 12. Open Questions (Resolved)

| Pertanyaan | Keputusan |
|---|---|
| **Admin pertama darimana?** | Hardcoded seeder: user `admin`, pass `admin`. Bisa ganti password dari dashboard. |
| **Auth pakai apa?** | Username + password (bcrypt via `Bun.password`), JWT httpOnly cookie. Skip email dulu, upgrade nanti. |
| **Database?** | SQLite via `bun:sqlite`. Backup cukup copy 1 file. |
| **Framework backend?** | Hono (Bun-native, mature, multi-runtime). |
| **Container?** | Single container, multi-stage Docker build. |
| **Iuran tetap + tambahan?** | Ya. `jumlah_fix` dari setting, `jumlah_tambahan` per tagihan (0 = tidak ada). |
| **Pembayaran parsial?** | Ya. Field `sisa` di tagihan, status `angsuran`. |
| **Bayar multi-bulan?** | Ya. Form checklist beberapa bulan, submit bulk pembayaran. |
| **No rumah di Cek Iuran?** | Ya, sebagai validasi tambahan (warga RT tahu nomor rumah sendiri). |
| **Tabel setting?** | Ya, key-value. Untuk konfigurasi RT dan iuran default. |
| **Rate limit?** | In-memory Map-based (5-10 req/menit per IP). Tidak perlu Redis. |
| **Ekspor data?** | CSV doang. PDF skip (YAGNI). |
| **Grafik?** | Chart.js via `react-chartjs-2`. |
| **Pembayaran online?** | Tidak. Admin/Bendahara catet manual (tunai / transfer). |
| **WhatsApp gateway?** | Tidak. Skip (YAGNI). |
| **Log aktivitas?** | Tidak. Cukup dari timestamp di tabel. Skip (YAGNI). |
