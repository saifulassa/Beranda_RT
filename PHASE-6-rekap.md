# Phase 6 — Rekap Keuangan + Export 📊

**Target:** Rekap pemasukan per bulan/tahun, grafik Chart.js, export CSV.

## Tasks

| # | Task | Detail |
|---|---|---|
| 6.1 | Rekap routes | `GET /api/admin/rekap` — query: `?bulan=&tahun=&start=&end=&page=&limit=`. Return: total pemasukan, daftar transaksi (warga, bulan, jumlah, metode, admin, tanggal) |
| 6.2 | Export CSV | `GET /api/admin/rekap/export` — query sama, return `Content-Type: text/csv` + `Content-Disposition: attachment`. Streaming response |
| 6.3 | Dashboard stats | Endpoint `GET /api/admin/dashboard` — total warga, iuran bulan ini (lunas/angsuran/belum), total kas (total jumlah_fix semua tagihan lunas), total tunggakan (total sisa semua tagihan) |
| 6.4 | Rekap page (admin) | Tabel transaksi + total pemasukan. Filter: bulan/tahun atau rentang tanggal |
| 6.5 | Grafik Chart.js | Grafik batang: pemasukan per bulan (12 bulan terakhir) di dashboard. Bisa pake `react-chartjs-2` |
| 6.6 | Export button | Tombol download CSV di halaman rekap |

## Deliverables

- Rekap keuangan: lihat total pemasukan + daftar transaksi
- Filter per bulan/tahun
- Grafik pemasukan 12 bulan (Chart.js)
- Download CSV — buka pake Excel/Google Sheets
- Dashboard stats akurat

---

**Preview Phase 7:** Pengumuman + permission checks semua route.
