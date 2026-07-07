import { Hono } from "hono";
import { eq, like, sql, and, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { sqlite } from "../db";
import { authMiddleware, roleGuard } from "../middleware/auth";
import * as schema from "../db/schema";

const tagihanRouter = new Hono();
tagihanRouter.use("*", authMiddleware, roleGuard("admin", "pak_rt", "bendahara"));
const db = drizzle(sqlite, { schema });

// GET /api/admin/tagihan — list + filter + search + pagination
tagihanRouter.get("/", async (c) => {
  const page = Math.max(1, parseInt(c.req.query("page") || "1"));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "20")));
  const offset = (page - 1) * limit;
  const search = c.req.query("search") || "";
  const bulan = c.req.query("bulan") || "";
  const status = c.req.query("status") || "";

  let where: (ReturnType<typeof sql>)[] = [];
  if (search) where.push(like(schema.warga.nama, `%${search}%`));
  if (bulan) where.push(eq(schema.tagihan.bulan, bulan));
  if (status) where.push(eq(schema.tagihan.status, status));

  const total = db.select({ count: sql<number>`COUNT(*)` }).from(schema.tagihan)
    .innerJoin(schema.warga, eq(schema.tagihan.wargaId, schema.warga.id))
    .where(and(...where) as any).get();

  const data = db.select({
    id: schema.tagihan.id,
    wargaId: schema.tagihan.wargaId,
    wargaNama: schema.warga.nama,
    wargaNoRumah: schema.warga.noRumah,
    bulan: schema.tagihan.bulan,
    jumlahFix: schema.tagihan.jumlahFix,
    jumlahTambahan: schema.tagihan.jumlahTambahan,
    jumlahTotal: sql`${schema.tagihan.jumlahFix} + ${schema.tagihan.jumlahTambahan}`,
    sisa: schema.tagihan.sisa,
    status: schema.tagihan.status,
    createdAt: schema.tagihan.createdAt,
  }).from(schema.tagihan)
    .innerJoin(schema.warga, eq(schema.tagihan.wargaId, schema.warga.id))
    .where(and(...where) as any)
    .orderBy(desc(schema.tagihan.bulan), asc(schema.warga.nama))
    .limit(limit).offset(offset).all();

  return c.json({
    data,
    total: total?.count || 0,
    page,
    limit,
  });
});

// POST /api/admin/tagihan/generate-bulk — generate for all warga
tagihanRouter.post("/generate-bulk", async (c) => {
  const { bulan } = await c.req.json();
  if (!bulan || !/^\d{4}-\d{2}$/.test(bulan)) {
    return c.json({ error: "Format bulan harus YYYY-MM" }, 400);
  }

  const setting = sqlite.query("SELECT value FROM setting WHERE key = 'iuran_default'").get() as any;
  const iuranFix = parseFloat(setting?.value || "50000");

  const allWarga = sqlite.query("SELECT id FROM warga").all() as any[];
  let created = 0;
  let skipped = 0;

  for (const w of allWarga) {
    const existing = sqlite.query(
      "SELECT id FROM tagihan WHERE warga_id = ? AND bulan = ?"
    ).get(w.id, bulan) as any;
    if (existing) { skipped++; continue; }

    sqlite.run(
      "INSERT INTO tagihan (warga_id, bulan, jumlah_fix, jumlah_tambahan, sisa, status) VALUES (?, ?, ?, 0, ?, 'belum')",
      [w.id, bulan, iuranFix, iuranFix]
    );
    created++;
  }

  return c.json({ ok: true, created, skipped, bulan, iuran_fix: iuranFix });
});

// POST /api/admin/tagihan — tambah individu
tagihanRouter.post("/", async (c) => {
  const { warga_id, bulan, jumlah_tambahan = 0 } = await c.req.json();
  if (!warga_id || !bulan) {
    return c.json({ error: "warga_id & bulan required" }, 400);
  }

  const existing = sqlite.query(
    "SELECT id FROM tagihan WHERE warga_id = ? AND bulan = ?"
  ).get(warga_id, bulan) as any;
  if (existing) return c.json({ error: "Warga sudah punya tagihan bulan ini" }, 409);

  const setting = sqlite.query("SELECT value FROM setting WHERE key = 'iuran_default'").get() as any;
  const iuranFix = parseFloat(setting?.value || "50000");
  const total = iuranFix + parseFloat(String(jumlah_tambahan));

  sqlite.run(
    "INSERT INTO tagihan (warga_id, bulan, jumlah_fix, jumlah_tambahan, sisa, status) VALUES (?, ?, ?, ?, ?, 'belum')",
    [warga_id, bulan, iuranFix, jumlah_tambahan, total]
  );

  const lastId = sqlite.query("SELECT last_insert_rowid() AS id").get() as any;
  const tagihan = sqlite.query("SELECT * FROM tagihan WHERE id = ?").get(lastId.id) as any;
  return c.json({ tagihan }, 201);
});

// PUT /api/admin/tagihan/:id — edit jumlah_tambahan
tagihanRouter.put("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const { jumlah_tambahan } = await c.req.json();

  const existing = sqlite.query("SELECT * FROM tagihan WHERE id = ?").get(id) as any;
  if (!existing) return c.json({ error: "Tagihan tidak ditemukan" }, 404);

  const tambahan = parseFloat(String(jumlah_tambahan || 0));
  const total = existing.jumlah_fix + tambahan;

  // Recalculate sisa and status after changing jumlah_tambahan
  sqlite.run(`
    UPDATE tagihan SET
      jumlah_tambahan = ?,
      sisa = ? - COALESCE((SELECT SUM(jumlah_bayar) FROM pembayaran WHERE tagihan_id = ?), 0),
      status = CASE
        WHEN ? - COALESCE((SELECT SUM(jumlah_bayar) FROM pembayaran WHERE tagihan_id = ?), 0) <= 0 THEN 'lunas'
        WHEN COALESCE((SELECT SUM(jumlah_bayar) FROM pembayaran WHERE tagihan_id = ?), 0) > 0 THEN 'angsuran'
        ELSE 'belum'
      END
    WHERE id = ?
  `, [tambahan, total, id, total, id, id, id]);

  const updated = sqlite.query("SELECT * FROM tagihan WHERE id = ?").get(id) as any;
  return c.json({ tagihan: updated });
});

// DELETE /api/admin/tagihan/:id
tagihanRouter.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const existing = sqlite.query("SELECT * FROM tagihan WHERE id = ?").get(id) as any;
  if (!existing) return c.json({ error: "Tagihan tidak ditemukan" }, 404);

  const payment = sqlite.query(
    "SELECT COUNT(*) AS count FROM pembayaran WHERE tagihan_id = ?"
  ).get(id) as any;
  if (payment.count > 0) return c.json({ error: "Tidak bisa hapus — sudah ada pembayaran" }, 409);

  sqlite.run("DELETE FROM tagihan WHERE id = ?", [id]);
  return c.json({ ok: true });
});

export default tagihanRouter;
