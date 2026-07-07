# Phase 9 — Polish + Deploy 🚀

**Target:** Final polishing, error handling, loading states, confirm dialogs, testing, Docker final, deploy via Cloudflare Tunnel.

## Tasks

| # | Task | Detail |
|---|---|---|
| 9.1 | Global error handling | Hono error handler: format error response konsisten `{error: string, details?: any}`. Handle 400, 401, 403, 404, 429, 500 |
| 9.2 | Loading states | Skeleton/spinner di semua halaman admin & publik saat fetch data |
| 9.3 | Toast notifications | Notifikasi sukses/gagal setelah action (simpan, hapus, bayar). Bisa pake react-hot-toast (small, no deps conflict) |
| 9.4 | Confirm dialogs | Konfirmasi sebelum hapus data (warga, tagihan, pengumuman, admin) — semua action destructive |
| 9.5 | Responsive UI | Cek semua halaman di mobile viewport. Sidebar admin → hamburger menu di mobile |
| 9.6 | Pagination semua tabel | Pastikan semua list endpoint punya pagination + UI pagination di frontend |
| 9.7 | Form validation | Validasi frontend (required fields, angka positif) + backend validation (Drizzle/Zod) |
| 9.8 | Testing | Tes manual alur utama: login → CRUD warga → generate tagihan → bayar → rekap → cek publik |
| 9.9 | Docker final | Optimasi Dockerfile (layer caching, minimal image), test `docker compose up` clean |
| 9.10 | README | Dokumentasi: cara install, run, deploy. Tech stack. Admin default |
| 9.11 | Deploy via CF Tunnel | Deploy di VPS, configure docker-compose, setup Cloudflare Tunnel ke domain |
| 9.12 | Backup strategy | Script/cron backup SQLite file (copy ke tempat aman) |

## Deliverables

- App production-ready: error handling rapih, loading state, toast
- Docker compose up — langsung jalan
- Deployed di `disnakersmg.web.id` via Cloudflare Tunnel
- Admin login `admin` / `admin`
- README lengkap
- Backup cron: kopi `data/beranda-rt.db` ke lokasi backup

---

**🎉 SELESAI! 🎉**
