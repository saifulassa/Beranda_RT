import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const admin = sqliteTable("admin", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").unique().notNull(),
  nama: text("nama").notNull().default(""),
  password: text("password").notNull(),
  role: text("role").notNull().default("admin"), // admin | pak_rt | bendahara
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
  lastLogin: text("last_login"),
});

export const setting = sqliteTable("setting", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});

export const warga = sqliteTable("warga", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull(),
  nik: text("nik"),
  noKk: text("no_kk"),
  noRumah: text("no_rumah"),
  noTelp: text("no_telp"),
  alamat: text("alamat"),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
});

export const tagihan = sqliteTable("tagihan", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  wargaId: integer("warga_id").notNull().references(() => warga.id),
  bulan: text("bulan").notNull(), // "2026-01"
  jumlahFix: real("jumlah_fix").notNull(),
  jumlahTambahan: real("jumlah_tambahan").notNull().default(0),
  sisa: real("sisa").notNull(),
  status: text("status").notNull().default("belum"), // belum | lunas | angsuran
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
});

export const pembayaran = sqliteTable("pembayaran", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tagihanId: integer("tagihan_id").notNull().references(() => tagihan.id),
  jumlahBayar: real("jumlah_bayar").notNull(),
  sisaSetelah: real("sisa_setelah").notNull(),
  metode: text("metode").default("tunai"),
  keterangan: text("keterangan").default(""),
  adminId: integer("admin_id").references(() => admin.id),
  paidAt: text("paid_at"),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
});

export const pengumuman = sqliteTable("pengumuman", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  judul: text("judul").notNull(),
  isi: text("isi").notNull(),
  status: text("status").notNull().default("draft"), // draft | published
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
  updatedAt: text("updated_at").default("CURRENT_TIMESTAMP"),
});
