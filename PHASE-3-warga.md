# Phase 3 — Setting RT + Manajemen Warga 👥

**Target:** CRUD setting RT (key-value), CRUD warga (nama, alamat, no_rumah, no_telp, email), tabel warga di admin dengan search + pagination.

## Tasks

| # | Task | Detail |
|---|---|---|
| 3.1 | Setting routes | `GET /api/admin/setting` (ambil semua), `PUT /api/admin/setting` (update batch key-value) |
| 3.2 | Setting page (admin) | Form dengan fields: rt_nama, rt_alamat, rt_kontak, iuran_fix, no_rekening. Simpan via PUT |
| 3.3 | Warga routes | `GET /api/admin/warga` (list + search + pagination), `POST` (tambah), `PUT /:id` (edit), `DELETE /:id` (hapus) |
| 3.4 | Tabel Warga page (admin) | Data table dengan kolom: nama, alamat, no_rumah, no_telp, email. Search input, pagination |
| 3.5 | Modal form warga | Form tambah/edit dalam modal. Fields: nama (required), alamat, no_rumah, no_telp, email |
| 3.6 | Delete confirm | Confirmation dialog sebelum hapus warga, cek apakah warga punya tagihan (warning) |
| 3.7 | Rate limit publik | Implementasi rate limiter Map-based untuk endpoint publik |

## Deliverables

- Setting RT bisa diupdate dari dashboard admin
- CRUD warga: tambah, edit, hapus, search (nama/alamat/no_rumah), pagination
- Setting default: iuran_fix = 50000, rt_nama = "RT 01 / RW 01"
- Search cepat — filter warga berdasarkan nama

---

**Preview Phase 4:** Tagihan iuran + generate bulk + tagihan tambahan.
