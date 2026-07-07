import { Hono } from "hono";
import { authMiddleware, roleGuard } from "../middleware/auth";
import { sqlite } from "../db";

const app = new Hono();
app.use("*", authMiddleware, roleGuard("admin", "pak_rt"));

// list all
app.get("/", (c) => {
  const page = Math.max(1, parseInt(c.req.query("page") || "1"));
  const limit = Math.min(50, Math.max(1, parseInt(c.req.query("limit") || "20")));
  const offset = (page - 1) * limit;
  const data = sqlite.query(
    "SELECT id, judul, isi, status, created_at, updated_at FROM pengumuman ORDER BY created_at DESC LIMIT ? OFFSET ?"
  ).all(limit, offset);
  const total = (sqlite.query("SELECT COUNT(*) AS c FROM pengumuman").get() as any).c;
  return c.json({ data, total, page, limit });
});

// detail
app.get("/:id", (c) => {
  const id = parseInt(c.req.param("id"));
  const item = sqlite.query(
    "SELECT id, judul, isi, status, created_at, updated_at FROM pengumuman WHERE id = ?"
  ).get(id) as any;
  if (!item) return c.json({ error: "Not found" }, 404);
  return c.json(item);
});

// create
app.post("/", async (c) => {
  const { judul, isi, status } = await c.req.json();
  if (!judul || !isi) return c.json({ error: "judul & isi required" }, 400);
  const s = status === "published" ? "published" : "draft";
  const now = new Date().toISOString();
  const r = sqlite.run(
    "INSERT INTO pengumuman (judul, isi, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    [judul, isi, s, now, now]
  );
  return c.json({ id: r.lastInsertRowid, judul, isi, status: s }, 201);
});

// update
app.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const { judul, isi, status } = await c.req.json();
  const existing = sqlite.query("SELECT id FROM pengumuman WHERE id = ?").get(id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  const s = status === "published" ? "published" : "draft";
  const now = new Date().toISOString();
  sqlite.run(
    "UPDATE pengumuman SET judul = COALESCE(?, judul), isi = COALESCE(?, isi), status = COALESCE(?, status), updated_at = ? WHERE id = ?",
    [judul || null, isi || null, s, now, id]
  );
  return c.json({ ok: true });
});

// delete
app.delete("/:id", (c) => {
  const id = parseInt(c.req.param("id"));
  const existing = sqlite.query("SELECT id FROM pengumuman WHERE id = ?").get(id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  sqlite.run("DELETE FROM pengumuman WHERE id = ?", [id]);
  return c.json({ ok: true });
});

export default app;
