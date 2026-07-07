import { Hono } from "hono";
import { eq, like, sql, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";

import { sqlite } from "../db";
import { authMiddleware, roleGuard } from "../middleware/auth";
import * as schema from "../db/schema";

const pembayaranRouter = new Hono();
pembayaranRouter.use("*", authMiddleware, roleGuard("admin", "pak_rt", "bendahara"));
const db = drizzle(sqlite, { schema });

// ─── Helper: update sisa & status tagihan ───────────────
function updateTagihanSisa(tagihanId: number) {
  const t = sqlite.query("SELECT jumlah_fix, jumlah_tambahan FROM tagihan WHERE id = ?").get(tagihanId) as any;
  if (!t) return;
  const total = t.jumlah_fix + t.jumlah_tambahan;
  const paid = sqlite.query("SELECT COALESCE(SUM(jumlah_bayar),0) AS total FROM pembayaran WHERE tagihan_id = ?").get(tagihanId) as any;
  const sisa = total - paid.total;
  let status = "belum";
  if (sisa <= 0) status = "lunas";
  else if (paid.total > 0) status = "angsuran";
  sqlite.run("UPDATE tagihan SET sisa = ?, status = ? WHERE id = ?", [sisa, status, tagihanId]);
}

// ─── POST /api/admin/pembayaran — single ─────────────────
pembayaranRouter.post("/", async (c) => {
  const { tagihan_id, jumlah_bayar, metode = "tunai", keterangan = "" } = await c.req.json();
  if (!tagihan_id || !jumlah_bayar) return c.json({ error: "tagihan_id & jumlah_bayar required" }, 400);

  const tagihan = sqlite.query("SELECT * FROM tagihan WHERE id = ?").get(tagihan_id) as any;
  if (!tagihan) return c.json({ error: "Tagihan tidak ditemukan" }, 404);

  const bayar = parseFloat(String(jumlah_bayar));
  if (bayar <= 0) return c.json({ error: "Jumlah bayar harus > 0" }, 400);
  if (bayar > tagihan.sisa) return c.json({ error: `Jumlah bayar (${bayar}) melebihi sisa (${tagihan.sisa})` }, 409);

  const sisaSetelah = tagihan.sisa - bayar;
  const adminId = c.get("adminId") as number;
  const paidAt = new Date().toISOString().slice(0, 19).replace("T", " ");

  sqlite.run(
    "INSERT INTO pembayaran (tagihan_id, jumlah_bayar, sisa_setelah, metode, keterangan, admin_id, paid_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [tagihan_id, bayar, Math.max(0, sisaSetelah), metode, keterangan, adminId, paidAt]
  );

  updateTagihanSisa(tagihan_id);

  const lastId = sqlite.query("SELECT last_insert_rowid() AS id").get() as any;
  const pm = sqlite.query("SELECT * FROM pembayaran WHERE id = ?").get(lastId.id) as any;
  return c.json({ pembayaran: pm }, 201);
});

// ─── POST /api/admin/pembayaran/bulk — bulk ──────────────
pembayaranRouter.post("/bulk", async (c) => {
  const { pembayaran: items } = await c.req.json();
  if (!items || !Array.isArray(items) || items.length === 0)
    return c.json({ error: "pembayaran must be non-empty array" }, 400);

  const adminId = c.get("adminId") as number;
  const paidAt = new Date().toISOString().slice(0, 19).replace("T", " ");
  const results: any[] = [];
  const errors: string[] = [];

  for (const [i, item] of items.entries()) {
    const { tagihan_id, jumlah_bayar, metode = "tunai", keterangan = "" } = item;
    const tagihan = sqlite.query("SELECT * FROM tagihan WHERE id = ?").get(tagihan_id) as any;
    if (!tagihan) { errors.push(`[${i}] tagihan ${tagihan_id} not found`); continue; }

    const bayar = parseFloat(String(jumlah_bayar));
    if (bayar <= 0 || bayar > tagihan.sisa) {
      errors.push(`[${i}] tagihan ${tagihan_id}: jumlah ${bayar} invalid (sisa ${tagihan.sisa})`);
      continue;
    }

    const sisaSetelah = tagihan.sisa - bayar;
    sqlite.run(
      "INSERT INTO pembayaran (tagihan_id, jumlah_bayar, sisa_setelah, metode, keterangan, admin_id, paid_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [tagihan_id, bayar, Math.max(0, sisaSetelah), metode, keterangan, adminId, paidAt]
    );
    updateTagihanSisa(tagihan_id);

    const lastId = sqlite.query("SELECT last_insert_rowid() AS id").get() as any;
    results.push({ ...sqlite.query("SELECT * FROM pembayaran WHERE id = ?").get(lastId.id) as any, index: i });
  }

  return c.json({ ok: true, created: results.length, errors: errors.length > 0 ? errors : undefined, pembayaran: results }, 201);
});

// ─── GET /api/admin/pembayaran — history ──────────────────
pembayaranRouter.get("/", async (c) => {
  const page = Math.max(1, parseInt(c.req.query("page") || "1"));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "20")));
  const offset = (page - 1) * limit;

  const tagihanId = c.req.query("tagihan_id") || "";
  const wargaId = c.req.query("warga_id") || "";
  const metode = c.req.query("metode") || "";
  const bulan = c.req.query("bulan") || "";

  let where: any[] = [];
  if (tagihanId) where.push(eq(schema.pembayaran.tagihanId, parseInt(tagihanId)));
  if (metode) where.push(eq(schema.pembayaran.metode, metode));
  if (bulan) where.push(like(schema.pembayaran.paidAt, `${bulan}%`));
  // warga_id filter requires join to tagihan
  const wFilter = wargaId ? eq(schema.tagihan.wargaId, parseInt(wargaId)) : null;

  let q = db.select({
    id: schema.pembayaran.id,
    tagihanId: schema.pembayaran.tagihanId,
    jumlahBayar: schema.pembayaran.jumlahBayar,
    sisaSetelah: schema.pembayaran.sisaSetelah,
    metode: schema.pembayaran.metode,
    keterangan: schema.pembayaran.keterangan,
    adminId: schema.pembayaran.adminId,
    paidAt: schema.pembayaran.paidAt,
    tagihanBulan: schema.tagihan.bulan,
    wargaNama: schema.warga.nama,
    wargaNoRumah: schema.warga.noRumah,
    tagihanStatus: schema.tagihan.status,
    tagihanJumlahFix: schema.tagihan.jumlahFix,
    tagihanJumlahTambahan: schema.tagihan.jumlahTambahan,
  }).from(schema.pembayaran)
    .innerJoin(schema.tagihan, eq(schema.pembayaran.tagihanId, schema.tagihan.id))
    .innerJoin(schema.warga, eq(schema.tagihan.wargaId, schema.warga.id));

  const whereClause = wFilter ? [...where, wFilter] : where;
  const data = (whereClause.length > 0 ? q.where(and(...whereClause) as any) : q)
    .orderBy(desc(schema.pembayaran.paidAt))
    .limit(limit).offset(offset).all();

  // Count total
  let countQ = db.select({ count: sql<number>`COUNT(*)` }).from(schema.pembayaran)
    .innerJoin(schema.tagihan, eq(schema.pembayaran.tagihanId, schema.tagihan.id))
    .innerJoin(schema.warga, eq(schema.tagihan.wargaId, schema.warga.id));
  const total = (whereClause.length > 0 ? countQ.where(and(...whereClause) as any) : countQ).get();

  return c.json({ data, total: total?.count || 0, page, limit });
});

export default pembayaranRouter;
