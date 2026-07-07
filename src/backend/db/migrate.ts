import { Database } from "bun:sqlite";

export function migrate(sqlite: Database) {
  sqlite.run(`CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    nama TEXT NOT NULL DEFAULT '',
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    last_login TEXT
  )`);
  sqlite.run(`CREATE TABLE IF NOT EXISTS setting (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`);
  sqlite.run(`CREATE TABLE IF NOT EXISTS warga (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama TEXT NOT NULL,
    nik TEXT,
    no_kk TEXT,
    no_rumah TEXT,
    no_telp TEXT,
    alamat TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  sqlite.run(`CREATE TABLE IF NOT EXISTS tagihan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warga_id INTEGER NOT NULL REFERENCES warga(id),
    bulan TEXT NOT NULL,
    jumlah_fix REAL NOT NULL,
    jumlah_tambahan REAL NOT NULL DEFAULT 0,
    sisa REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'belum',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  sqlite.run(`CREATE TABLE IF NOT EXISTS pembayaran (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tagihan_id INTEGER NOT NULL REFERENCES tagihan(id),
    jumlah_bayar REAL NOT NULL,
    sisa_setelah REAL NOT NULL,
    metode TEXT DEFAULT 'tunai',
    keterangan TEXT DEFAULT '',
    admin_id INTEGER REFERENCES admin(id),
    paid_at TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  sqlite.run(`CREATE TABLE IF NOT EXISTS pengumuman (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    judul TEXT NOT NULL,
    isi TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  console.log("✅ Tables ready");
}
