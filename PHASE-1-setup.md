# Phase 1 — Setup Project 🏗️

**Target:** Project structure beres, Bun + Hono + Drizzle + SQLite jalan, React Vite + Tailwind siap develop, Docker multi-stage build, seeder admin & setting, SPA fallback.

## Tasks

| # | Task | Detail |
|---|---|---|
| 1.1 | Init project Bun | `bun init`, install deps: `hono`, `@hono/jwt`, `drizzle-orm`, `better-sqlite3` (Drizzle SQLite driver), `react`, `react-dom`, `react-router-dom`, `lucide-react`, `tailwindcss`, `vite`, `@vitejs/plugin-react`, `drizzle-kit` (dev) |
| 1.2 | Struktur folder | Buat folder `src/backend/`, `src/frontend/`, `src/shared/` sesuai struktur project |
| 1.3 | Drizzle schema | Definisikan semua tabel: `setting`, `warga`, `admin`, `tagihan`, `pembayaran`, `pengumuman` |
| 1.4 | DB init + migrasi | `drizzle-kit generate` + `drizzle-kit migrate`, pastikan SQLite file terbentuk di `data/` |
| 1.5 | Hono entry + routes skeleton | Setup Hono app, CORS, body parser. Buat skeleton routes tiap modul (return placeholder JSON) |
| 1.6 | Seeder | Auto-seed pas first run: admin `admin`/`admin`, setting default |
| 1.7 | React Vite + Tailwind | Init React app, config Tailwind, setup router (react-router-dom) dengan rute publik + admin layout |
| 1.8 | Static serve + SPA fallback | Hono serve `frontend/dist/`, semua non-API route return `index.html` |
| 1.9 | Docker multi-stage | Dockerfile: build frontend → serve from Hono. docker-compose dengan volume `./data:/app/data` |
| 1.10 | Verifikasi | `bun run dev` → API respond, frontend render, seeder jalan, Docker build sukses |

## Dependencies

```
bun add hono @hono/jwt drizzle-orm better-sqlite3
bun add -d drizzle-kit typescript @types/better-sqlite3
cd src/frontend && bun create vite . --template react-ts && bun add tailwindcss @tailwindcss/vite react-router-dom lucide-react react-chartjs-2 chart.js
```

## Deliverables

- Project bisa jalan: `bun run src/backend/index.ts`
- Frontend render di browser (`localhost:3000`)
- API `/api/auth/me` return 401 (blom login) — bukan crash
- Seeder jalan: DB `data/beranda-rt.db` terisi admin + setting default
- Docker build sukses: `docker compose build`

---

**Preview Phase 2:** Auth system — login page, JWT middleware, role guard.
