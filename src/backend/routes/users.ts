import { Hono } from "hono";
import { authMiddleware, roleGuard } from "../middleware/auth";
import { sqlite } from "../db";

const app = new Hono();
app.use("*", authMiddleware, roleGuard("admin"));

// list all
app.get("/", (c) => {
  const data = sqlite.query(
    "SELECT id, username, nama, role, created_at, last_login FROM admin ORDER BY id"
  ).all();
  return c.json({ data });
});

// create
app.post("/", async (c: any) => {
  const { username, nama, password, role } = await c.req.json();
  if (!username || !password) return c.json({ error: "username & password required" }, 400);
  const exist = sqlite.query("SELECT id FROM admin WHERE username = ?").get(username);
  if (exist) return c.json({ error: "Username already taken" }, 409);
  const r = role || "admin";
  const hash = await Bun.password.hash(password);
  const now = new Date().toISOString();
  const res = sqlite.run(
    "INSERT INTO admin (username, nama, password, role, created_at) VALUES (?, ?, ?, ?, ?)",
    [username, nama || username, hash, r, now]
  );
  return c.json({ id: res.lastInsertRowid, username, nama, role: r }, 201);
});

// update
app.put("/:id", async (c: any) => {
  const id = parseInt(c.req.param("id"));
  const { nama, password, role } = await c.req.json();
  const existing = sqlite.query("SELECT id FROM admin WHERE id = ?").get(id) as any;
  if (!existing) return c.json({ error: "Not found" }, 404);
  if (password) {
    const hash = await Bun.password.hash(password);
    sqlite.run("UPDATE admin SET nama = COALESCE(?, nama), password = ?, role = COALESCE(?, role) WHERE id = ?",
      [nama || null, hash, role || null, id]);
  } else {
    sqlite.run("UPDATE admin SET nama = COALESCE(?, nama), role = COALESCE(?, role) WHERE id = ?",
      [nama || null, role || null, id]);
  }
  return c.json({ ok: true });
});

// delete — cannot delete self
app.delete("/:id", (c: any) => {
  const id = parseInt(c.req.param("id"));
  const adminId = c.get("adminId") as number;
  if (id === adminId) return c.json({ error: "Cannot delete yourself" }, 400);
  const existing = sqlite.query("SELECT id FROM admin WHERE id = ?").get(id) as any;
  if (!existing) return c.json({ error: "Not found" }, 404);
  sqlite.run("DELETE FROM admin WHERE id = ?", [id]);
  return c.json({ ok: true });
});

export default app;
