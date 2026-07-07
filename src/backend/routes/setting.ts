import { Hono } from "hono";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { sqlite } from "../db";
import { authMiddleware, roleGuard } from "../middleware/auth";
import * as schema from "../db/schema";

const db = drizzle(sqlite, { schema });
const app = new Hono();

app.use("*", authMiddleware, roleGuard("admin", "pak_rt", "bendahara"));

// GET all settings
app.get("/", (c) => {
  const rows = sqlite.query("SELECT key, value FROM setting").all() as any[];
  const data: Record<string, string> = {};
  for (const r of rows) data[r.key] = r.value;
  return c.json({ data });
});

// PUT batch update
app.put("/", async (c) => {
  const { data } = await c.req.json() as { data: Record<string, string> };
  const stmt = sqlite.prepare("INSERT OR REPLACE INTO setting (key, value) VALUES (?, ?)");
  const tx = sqlite.transaction((entries: [string, string][]) => {
    for (const [k, v] of entries) stmt.run(k, v);
  });
  tx(Object.entries(data));
  return c.json({ ok: true });
});

export default app;
