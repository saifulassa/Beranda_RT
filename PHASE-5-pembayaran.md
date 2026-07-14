# Phase 5 — Pembayaran 💰

**Target:** Catat pembayaran single + partial + multi-bulan, histori per tagihan, update status & sisa otomatis.

## Tasks

| # | Task | Detail |
|---|---|---|
| 5.1 | Pembayaran single | `POST /api/admin/pembayaran` — body: `{tagihan_id, jumlah_bayar, metode (tunai/transfer), keterangan}`. Validasi: `jumlah_bayar <= sisa` |
| 5.2 | Pembayaran bulk | `POST /api/admin/pembayaran/bulk` — body: `{pembayaran: [{tagihan_id, jumlah_bayar, metode, keterangan}]}`. Loop create N pembayaran, validasi total <= total sisa semua tagihan |
| 5.3 | Update sisa & status | Setelah insert pembayaran: `tagihan.sisa -= jumlah_bayar`. Update status: `lunas` kalo `sisa <= 0`, `angsuran` kalo `sisa > 0 && ada pembayaran sebelumnya` |
| 5.4 | Riwayat pembayaran | `GET /api/admin/pembayaran?tagihan_id=` — return list pembayaran: jumlah, sisa_setelah, metode, admin, keterangan, paid_at |
| 5.5 | Page Bayar Tagihan (admin) | Pilih warga → lihat daftar tagihan blm lunas → centang satu/beberapa → input jumlah bayar + metode → submit |
| 5.6 | Histori Pembayaran page | Timeline pembayaran: tabel dengan kolom warga, bulan, jumlah, sisa, metode, admin, tanggal |
| 5.7 | Filter histori | Filter histori: bulan, warga, metode, admin |

## Deliverables

- Bayar 1 tagihan: input jumlah, otomatis update sisa + status
- Bayar parsial: bayar setengah, status jadi "angsuran", sisa terhitung
- Bayar multi-bulan: centang 12 bulan → bayar total 12x iuran
- Histori pembayaran per tagihan
- Validasi ga bisa bayar lebih dari sisa
- Tabel histori pembayaran dengan filter

---

**Preview Phase 6:** Rekap Keuangan + Export CSV.
