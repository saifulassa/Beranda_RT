# Phase 4 — Tagihan Iuran 📋

**Target:** Generate tagihan bulk per bulan, CRUD tagihan, tagihan tambahan (variabel per tagihan), filter + pagination.

## Tasks

| # | Task | Detail |
|---|---|---|
| 4.1 | Tagihan routes | `GET /api/admin/tagihan` (list + filter `?bulan=&status=&warga_id=&page=&limit=`), `POST` (tambah individu), `PUT /:id` (edit jumlah_tambahan), `DELETE /:id` (hapus, cek sisa) |
| 4.2 | Generate bulk | `POST /api/admin/tagihan/generate-bulk` — ambil `iuran_fix` dari setting, create tagihan utk semua warga di bulan tertentu. Body: `{bulan}`. Skip warga yg udah punya tagihan bulan itu |
| 4.3 | Komponen tagihan | `jumlah_fix` (dari setting, snapshot), `jumlah_tambahan` (0 = none), `jumlah_total`, `sisa`, `status` (belum/angsuran/lunas) |
| 4.4 | Tabel Tagihan (admin) | Data table: warga, bulan, jumlah fix, tambahan, total, sisa, status. Filter: bulan (YYYY-MM), status. Search by warga |
| 4.5 | Modal tambah tagihan | Pilih warga, bulan, jumlah_tambahan (opsional). Auto-set jumlah_fix dari setting |
| 4.6 | Modal edit tagihan | Ubah jumlah_tambahan. **Note:** jumlah_fix tidak bisa diubah (history). Kalo mau ubah, hapus + generate ulang |
| 4.7 | Delete tagihan | Hanya bisa kalo `sisa == jumlah_total` (belum ada pembayaran). Konfirmasi dialog |
| 4.8 | Tagihan Tambahan page | View + edit tagihan tambahan per warga per bulan (sama spt edit tagihan) |

## Deliverables

- Generate tagihan 1 klik: semua warga dapat tagihan bulan tertentu
- Tabel tagihan dengan filter bulan + status
- Tambah/edit tagihan individu (untuk warga baru di tengah bulan)
- Tagihan tambahan: bisa nambah biaya variabel per tagihan
- Hapus tagihan kalo belum ada pembayaran

---

**Preview Phase 5:** Pembayaran — bayar tagihan (single, partial, multi-bulan).
