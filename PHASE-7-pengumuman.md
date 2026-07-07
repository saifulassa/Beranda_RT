# Phase 7 — Pengumuman + Admin Users 📢

**Target:** CRUD pengumuman (published/draft), manajemen admin (tambah/hapus/edit role), permission checks semua route backend & frontend.

## Tasks

| # | Task | Detail |
|---|---|---|
| 7.1 | Pengumuman routes | `GET /api/admin/pengumuman` (list semua, page+limit), `GET /:id` (detail), `POST` (tambah), `PUT /:id` (edit), `DELETE /:id` (hapus). Field: judul, isi, published (0/1) |
| 7.2 | Pengumuman page (admin) | Tabel pengumuman: judul, status (draft/published), tanggal. Modal form tambah/edit. Toggle published |
| 7.3 | Pengumuman publik routes | `GET /api/pengumuman` (published only, page+limit), `GET /:id` (detail). No auth |
| 7.4 | Admin users routes | `GET /api/admin/users` (list), `POST` (tambah: username, nama, password, role), `PUT /:id` (edit), `DELETE /:id` (hapus). Proteksi: ga bisa hapus diri sendiri |
| 7.5 | Admin users page | Tabel admin: username, nama, role, last_login. Modal tambah/edit. Delete dengan konfirmasi |
| 7.6 | Permission check backend | Audit semua route — pastikan role guard middleware terpasang dengan benar sesuai role matrix |
| 7.7 | Permission check frontend | Sembunyikan menu/nav yang ga bisa diakses role tertentu (ga usah strict, backend udah guard) |

## Deliverables

- CRUD pengumuman + published/draft status
- Pengumuman published muncul di endpoint publik
- Manajemen admin: tambah admin baru, ganti role
- Ga bisa hapus admin terakhir / diri sendiri
- Semua endpoint admin punya role guard yang benar

---

**Preview Phase 8:** Halaman publik — Beranda, Cek Iuran, Tentang RT.
