# Phase 2 — Auth System 🔐

**Target:** Login/logout pake username+password, JWT httpOnly cookie, role guard middleware, halaman login React, protected route di frontend.

## Tasks

| # | Task | Detail |
|---|---|---|
| 2.1 | Auth routes | `POST /api/auth/login` (verify username+password → sign JWT → set cookie), `POST /api/auth/logout` (clear cookie), `GET /api/auth/me` (return admin data) |
| 2.2 | JWT middleware | Middleware verify JWT dari cookie, set `c.set('admin', payload)` |
| 2.3 | Role guard middleware | Middleware cek `admin.role` — parameter: allowed roles array. 403 kalo ga punya akses |
| 2.4 | Login page (React) | Form username + password, submit ke `/api/auth/login`, redirect ke `/admin` kalo sukses, tampilkan error kalo gagal |
| 2.5 | Protected route (React) | HOC/component wrapper: cek `GET /api/auth/me`, kalo 401 redirect `/login`. Render kids kalo 200 |
| 2.6 | Logout button | Di sidebar admin, POST `/api/auth/logout` → redirect `/login` |
| 2.7 | Rate limit login | Pasang rate limiter di `POST /api/auth/login` (5 req/menit per IP) |
| 2.8 | Error handling | Global error handler middleware (401, 403, 429, 500 → JSON response konsisten) |

## Deliverables

- Login page di `/login` — form + submit + error feedback
- Setelah login, cookie `token=<JWT>` ter-set
- Refresh page → masih login (cookie persist)
- `GET /api/auth/me` return admin data kalo valid cookie
- Protected route redirect ke `/login` kalo ga ada cookie
- Role guard: endpoint admin-only return 403 kalo role bukan admin
- Logout → cookie cleared, redirect login
- 5 gagal login berturut-turut → rate limited 1 menit

---

**Preview Phase 3:** Setting RT + CRUD Warga.
