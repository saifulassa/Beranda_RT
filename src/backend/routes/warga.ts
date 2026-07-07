import { Hono } from "hono";
import { eq, like, sql, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { sqlite } from "../db";
import { authMiddleware, roleGuard } from "../middleware/auth";
import * as schema from "../db/schema";

const db = drizzle(sqlite, { schema });
const app = new Hono();

app.use("*", authMiddleware, roleGuard("admin", "pak_rt"));

// GET /api/admin/warga?search=&page=&limit=
app.get("/", async (c) => {
  const search = c.req.query("search") || "";
  const page = Math.max(1, parseInt(c.req.query("page") || "1"));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "20")));
  const offset = (page - 1) * limit;

  let data, total: number;

  if (search) {
    const p = `%${search}%`;
    data = sqlite.query(
      "SELECT id, nama, nik, no_kk, no_rumah, no_telp, alamat FROM warga WHERE nama LIKE ? OR alamat LIKE ? OR no_rumah LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?"
    ).all(p, p, p, limit, offset);
    const row = sqlite.query(
      "SELECT COUNT(*) AS count FROM warga WHERE nama LIKE ? OR alamat LIKE ? OR no_rumah LIKE ?"
    ).get(p, p, p) as any;
    total = row.count;
  } else {
    data = sqlite.query(
      "SELECT id, nama, nik, no_kk, no_rumah, no_telp, alamat, created_at FROM warga ORDER BY id DESC LIMIT ? OFFSET ?"
    ).all(limit, offset);
    const row = sqlite.query("SELECT COUNT(*) AS count FROM warga").get() as any;
    total = row.count;
  }

  return c.json({ data, total, page, limit });
});

// POST /api/admin/warga — create
app.post("/", async (c) => {
  const body = await c.req.json() as any;
  if (!body.nama) return c.json({ error: "Nama wajib diisi" }, 400);

  const stmt = sqlite.prepare(
    "INSERT INTO warga (nama, nik, no_kk, no_rumah, no_telp, alamat) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const info = stmt.run(body.nama, body.nik || null, body.no_kk || null, body.no_rumah || null, body.no_telp || null, body.alamat || null);
  const warga = sqlite.query("SELECT * FROM warga WHERE id = ?").get(info.lastInsertRowid) as any;

  return c.json({ warga }, 201);
});

// PUT /api/admin/warga/:id — update
app.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json() as any;

  const existing = sqlite.query("SELECT id FROM warga WHERE id = ?").get(id);
  if (!existing) return c.json({ error: "Warga tidak ditemukan" }, 404);

  sqlite.run(
    "UPDATE warga SET nama=?, nik=?, no_kk=?, no_rumah=?, no_telp=?, alamat=? WHERE id=?",
    body.nama, body.nik || null, body.no_kk || null, body.no_rumah || null, body.no_telp || null, body.alamat || null, id
  );

  const warga = sqlite.query("SELECT * FROM warga WHERE id = ?").get(id) as any;
  return c.json({ warga });
});

// DELETE /api/admin/warga/:id — hapus (cek tagihan dulu)
app.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const existing = sqlite.query("SELECT id FROM warga WHERE id = ?").get(id);
  if (!existing) return c.json({ error: "Warga tidak ditemukan" }, 404);

  // ponytail: cek apakah warga punya tagihan belum lunas
  const tagihan = sqlite.query("SELECT COUNT(*) AS count FROM tagihan WHERE warga_id = ? AND status != 'lunas'").get(id) as any;
  if (tagihan.count > 0) {
    return c.json({ error: `Warga masih punya ${tagihan.count} tagihan belum lunas` }, 409);
  }

  sqlite.run("DELETE FROM pembayaran WHERE tagihan_id IN (SELECT id FROM tagihan WHERE warga_id = ?)", id);
  sqlite.run("DELETE FROM tagihan WHERE warga_id = ?", id);
  sqlite.run("DELETE FROM warga WHERE id = ?", id);

  return c.json({ ok: true });
});

export default app;
