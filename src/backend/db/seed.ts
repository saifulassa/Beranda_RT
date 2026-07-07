import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "./schema";

export async function seed(db: any, sqlite: Database) {
  // Check if already seeded
  const row = sqlite.query("SELECT COUNT(*) AS count FROM admin").get() as any;
  if (row.count > 0) {
    console.log("ℹ️  DB already seeded, skipping");
    return;
  }

  const hash = await Bun.password.hash("admin");

  // Admin users
  sqlite.run("INSERT INTO admin (username, nama, password, role) VALUES ('admin', 'Admin RT', ?, 'admin')", [hash]);
  sqlite.run("INSERT INTO admin (username, nama, password, role) VALUES ('pak_rt', 'Pak RT', ?, 'pak_rt')", [hash]);
  sqlite.run("INSERT INTO admin (username, nama, password, role) VALUES ('bendahara', 'Bendahara', ?, 'bendahara')", [hash]);
  console.log("✅ Admin: admin/admin, pak_rt/admin, bendahara/admin");

  // Settings
  const settings = [
    ["nama_rt", "RW 03 Kelurahan Sukamaju"],
    ["alamat", "Jl. Mawar No. 123, RT 03 RW 08"],
    ["no_rekening", "1234567890 - Bank ABC"],
    ["iuran_default", "50000"],
    ["tahun_aktif", "2026"],
    ["rt_kontak", "081234567890 / rw03sukamaju@gmail.com"],
    ["rt_tagline", "Bergerak Bersama, Membangun Masyarakat"],
  ];
  for (const [k, v] of settings) {
    sqlite.run("INSERT INTO setting (key, value) VALUES (?, ?)", [k, v]);
  }
  console.log("✅ Settings created");

  // Sample warga (4, 2 KK)
  sqlite.run("INSERT INTO warga (nama, nik, no_kk, no_rumah, no_telp, alamat) VALUES (?,?,?,?,?,?)",
    ["Ahmad Fauzi", "3374010101010001", "KK001", "A1", "081234567890", "Jl. Mawar No. 1"]);
  sqlite.run("INSERT INTO warga (nama, nik, no_kk, no_rumah, no_telp, alamat) VALUES (?,?,?,?,?,?)",
    ["Budi Santoso", "3374010101010002", "KK001", "A2", "081234567891", "Jl. Mawar No. 2"]);
  sqlite.run("INSERT INTO warga (nama, nik, no_kk, no_rumah, no_telp, alamat) VALUES (?,?,?,?,?,?)",
    ["Citra Dewi", "3374010101010003", "KK002", "B1", "081234567892", "Jl. Melati No. 1"]);
  sqlite.run("INSERT INTO warga (nama, nik, no_kk, no_rumah, no_telp, alamat) VALUES (?,?,?,?,?,?)",
    ["Dodi Prasetyo", "3374010101010004", "KK002", "B2", "081234567893", "Jl. Melati No. 2"]);

  // Sample tagihan (Jan-Jun 2026 for 4 warga = 24 rows)
  const months = ["2026-01","2026-02","2026-03","2026-04","2026-05","2026-06"];
  for (let wid = 1; wid <= 4; wid++) {
    for (const bulan of months) {
      sqlite.run("INSERT INTO tagihan (warga_id, bulan, jumlah_fix, jumlah_tambahan, sisa, status) VALUES (?,?,?,?,?,?)",
        [wid, bulan, 50000, 0, 50000, "belum"]);
    }
  }

  // Sample pembayaran (warga1 Jan & warga2 Jan)
  sqlite.run("INSERT INTO pembayaran (tagihan_id, jumlah_bayar, sisa_setelah, metode, admin_id, paid_at) VALUES (?,?,?,?,?,?)",
    [1, 50000, 0, "tunai", 1, "2026-01-15 09:00:00"]);
  sqlite.run("INSERT INTO pembayaran (tagihan_id, jumlah_bayar, sisa_setelah, metode, admin_id, paid_at) VALUES (?,?,?,?,?,?)",
    [7, 50000, 0, "transfer", 1, "2026-01-20 10:30:00"]);
  sqlite.run("UPDATE tagihan SET status = 'lunas', sisa = 0 WHERE id IN (1,7)");
  console.log("✅ Sample data: 4 warga (2 KK), tagihan Jan-Jun, 2 pembayaran");

  // Sample pengumuman
  sqlite.run("INSERT INTO pengumuman (judul, isi, status) VALUES (?,?,?)",
    ["Selamat Tahun Baru 2026", "Selamat tahun baru! Semoga RW kita makin maju dan kompak.", "published"]);
  sqlite.run("INSERT INTO pengumuman (judul, isi, status) VALUES (?,?,?)",
    ["Jadwal Kerja Bakti", "Kerja bakti mingguan setiap hari Minggu jam 07.00 WIB.", "published"]);
  sqlite.run("INSERT INTO pengumuman (judul, isi, status) VALUES (?,?,?)",
    ["Informasi Iuran Bulanan", "Iuran bulanan Rp50.000 untuk keamanan dan kebersihan lingkungan.", "draft"]);
  console.log("✅ Pengumuman: 2 published, 1 draft");
}
