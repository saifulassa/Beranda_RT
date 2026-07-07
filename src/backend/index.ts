import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import { sign } from "hono/jwt";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";

import { sqlite } from "./db";
import { migrate } from "./db/migrate";
import { seed } from "./db/seed";
import { rateLimit } from "./middleware/rate-limit";
import { authMiddleware, roleGuard } from "./middleware/auth";
import { errorHandler } from "./middleware/error-handler";
import settingRoutes from "./routes/setting";
import wargaRoutes from "./routes/warga";
import tagihanRoutes from "./routes/tagihan";
import pembayaranRoutes from "./routes/pembayaran";
import rekapRoutes, { dashboardHandler } from "./routes/rekap";
import pengumumanRoutes from "./routes/pengumuman";
import usersRoutes from "./routes/users";
import * as schema from "./db/schema";

const JWT_SECRET = process.env.JWT_SECRET || "beranda-rt-secret-change-in-production";
const db = drizzle(sqlite, { schema });

// ─── Init DB tables + seed ──────────────────────────
migrate(sqlite);
await seed(db, sqlite);

const app = new Hono();
app.onError(errorHandler);
app.use("/api/*", cors());
app.use("/api/auth/login", rateLimit(5, 60_000));

// ─── Public API ──────────────────────────────────────
app.get("/api/health", (c) => c.json({ status: "ok" }));

app.get("/api", async (c) => {
  const wargaCount = sqlite.query("SELECT COUNT(*) AS count FROM warga").get() as any;
  const kkCount = sqlite.query("SELECT COUNT(DISTINCT no_kk) AS count FROM warga").get() as any;
  const income = sqlite.query(
    "SELECT COALESCE(SUM(p.jumlah_bayar),0) AS total FROM pembayaran p JOIN tagihan t ON p.tagihan_id = t.id WHERE t.bulan = ?"
  ).get("2026-06") as any;
  return c.json({
    total_warga: wargaCount.count,
    total_kk: kkCount.count,
    pemasukan_bulan_ini: income.total,
    pengeluaran_bulan_ini: 0,
    saldo_bulan_ini: income.total,
  });
});

app.post("/api/cek-iuran", rateLimit(10, 60_000), async (c) => {
  const { nama, no_rumah } = await c.req.json();
  if (!nama || !no_rumah) return c.json({ error: "Nama dan No Rumah harus diisi" }, 400);

  const warga = sqlite.query(
    "SELECT id, nama, no_rumah, nik, alamat FROM warga WHERE nama LIKE ? AND no_rumah = ?"
  ).all(`%${nama}%`, no_rumah) as any[];

  if (warga.length === 0) return c.json({ warga: [], tagihan: [] });

  const ids = warga.map((w: any) => w.id);
  const tagihan = sqlite.query(
    `SELECT t.id, t.warga_id, t.bulan, t.jumlah_fix, t.jumlah_tambahan, t.sisa, t.status,
            w.nama AS warga_nama, w.no_rumah
     FROM tagihan t JOIN warga w ON t.warga_id = w.id
     WHERE t.warga_id IN (${ids.map(() => "?").join(",")})
     ORDER BY t.bulan DESC`
  ).all(...ids) as any[];

  const tagihanIds = tagihan.map((t: any) => t.id);
  let pembayaran: any[] = [];
  if (tagihanIds.length > 0) {
    pembayaran = sqlite.query(
      `SELECT p.*, t.bulan FROM pembayaran p JOIN tagihan t ON p.tagihan_id = t.id
       WHERE p.tagihan_id IN (${tagihanIds.map(() => "?").join(",")})
       ORDER BY p.paid_at DESC`
    ).all(...tagihanIds) as any[];
  }

  return c.json({ warga, tagihan, pembayaran });
});

app.get("/api/pengumuman", async (c) => {
  const page = Math.max(1, parseInt(c.req.query("page") || "1"));
  const limit = Math.min(50, Math.max(1, parseInt(c.req.query("limit") || "10")));
  const offset = (page - 1) * limit;

  const data = db.select().from(schema.pengumuman)
    .where(eq(schema.pengumuman.status, "published"))
    .limit(limit).offset(offset).all();

  const total = sqlite.query(
    "SELECT COUNT(*) AS count FROM pengumuman WHERE status = 'published'"
  ).get() as any;

  return c.json({ data, total: total.count, page, limit });
});

app.get("/api/pengumuman/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const p = sqlite.query(
    "SELECT id, judul, isi, status, created_at, updated_at FROM pengumuman WHERE id = ? AND status = 'published'"
  ).get(id) as any;
  if (!p) return c.json({ error: "Pengumuman tidak ditemukan" }, 404);
  return c.json(p);
});

app.get("/api/setting/publik", async (c) => {
  const rows = sqlite.query("SELECT key, value FROM setting WHERE key IN ('nama_rt','alamat','rt_kontak','rt_tagline')").all() as any[];
  const data: Record<string, string> = {};
  for (const r of rows) data[r.key] = r.value;
  return c.json({ data });
});

// ─── Auth ────────────────────────────────────────────
app.post("/api/auth/login", async (c) => {
  const { username, password } = await c.req.json();
  if (!username || !password) {
    return c.json({ error: "Username & password required" }, 400);
  }

  const user = sqlite.query(
    "SELECT id, nama, username, password, role FROM admin WHERE username = ?"
  ).get(username) as any;

  if (!user) return c.json({ error: "Invalid credentials" }, 401);

  const match = await Bun.password.verify(password, user.password);
  if (!match) return c.json({ error: "Invalid credentials" }, 401);

  sqlite.run("UPDATE admin SET last_login = ? WHERE id = ?", [new Date().toISOString(), user.id]);

  const token = await sign(
    { sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + 7 * 86400 },
    JWT_SECRET,
  );

  setCookie(c, "token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    maxAge: 7 * 86400,
  });

  return c.json({
    admin: { id: user.id, nama: user.nama, username: user.username, role: user.role },
  });
});

app.get("/api/auth/me", authMiddleware, async (c: any) => {
  const adminId = c.get("adminId") as number;
  const user = sqlite.query(
    "SELECT id, nama, username, role FROM admin WHERE id = ?"
  ).get(adminId) as any;
  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json({ admin: user });
});

app.post("/api/auth/logout", (c) => {
  setCookie(c, "token", "", { httpOnly: true, maxAge: 0, path: "/" });
  return c.json({ ok: true });
});

// ─── Admin routes ──────────────────────────────────
app.route("/api/admin/setting", settingRoutes);
app.route("/api/admin/warga", wargaRoutes);
app.route("/api/admin/tagihan", tagihanRoutes);
app.route("/api/admin/pembayaran", pembayaranRoutes);
app.route("/api/admin/rekap", rekapRoutes);
app.get("/api/admin/dashboard", authMiddleware, roleGuard("admin", "pak_rt", "bendahara"), dashboardHandler);
app.route("/api/admin/pengumuman", pengumumanRoutes);
app.route("/api/admin/users", usersRoutes);

// ─── SPA static files ────────────────────────────────
app.use("/*", serveStatic({ root: "./src/frontend/dist" }));

app.get("*", async (c) => {
  if (c.req.path.startsWith("/api/")) {
    return c.json({ error: "Not found" }, 404);
  }
  const file = Bun.file("./src/frontend/dist/index.html");
  if (await file.exists()) {
    return c.html(await file.text());
  }
  return c.html(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Beranda RT</title></head><body>
    <h1>Beranda RT API</h1>
    <p>Frontend not built yet. Run: <code>cd src/frontend && bun run build</code></p>
    <p><a href="/api/health">/api/health</a></p>
  </body></html>`);
});

// ─── Start ──────────────────────────────────────────
const port = parseInt(process.env.PORT || "3000");
console.log(`🚀 Beranda RT running on http://localhost:${port}`);
export default { port, fetch: app.fetch };
