# Phase 8 — Halaman Publik 🏠

**Target:** Semua halaman publik — Beranda, Cek Iuran, Pengumuman publik, Tentang RT. Selesai 100% frontend.

## Tasks

| # | Task | Detail |
|---|---|---|
| 8.1 | Beranda (`/`) | Hero section — nama RT + tagline (dari setting). Link cepat: Pengumuman, Cek Iuran, Tentang. Pengumuman terbaru (3 item). Footer kontak |
| 8.2 | Pengumuman publik (`/pengumuman`) | List card pengumuman published, sorted by date. Pagination 10/halaman |
| 8.3 | Detail pengumuman (`/pengumuman/:id`) | Judul + isi lengkap + tanggal publish |
| 8.4 | Cek Iuran (`/cek-iuran`) | Form: Nama + No Rumah → submit → tampilkan tabel tagihan warga: bulan, jumlah_total, sisa, status. Plus histori pembayaran. **Rate limited** |
| 8.5 | Tentang RT (`/tentang`) | Informasi RT dari setting (rt_nama, rt_alamat, rt_kontak). Statis-friendly |
| 8.6 | Layout publik | Navbar publik (Beranda, Pengumuman, Cek Iuran, Tentang, Login) + Footer. Responsive mobile |

## Deliverables

- Beranda RT — landing page dengan info RT + cuplikan pengumuman
- Warga bisa cek iuran: input nama + no rumah → lihat status tagihan semua bulan
- Daftar pengumuman publik dengan pagination
- Tentang RT — profil RT dari setting
- Link login/admin di pojok kanan untuk admin
- Semua halaman mobile-friendly (Tailwind responsive)

---

**Preview Phase 9:** Polish + Deploy.
