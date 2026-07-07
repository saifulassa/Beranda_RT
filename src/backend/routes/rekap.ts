import { Hono } from "hono";
import { authMiddleware, roleGuard } from "../middleware/auth";
import { sqlite } from "../db";

const app = new Hono();
app.use("*", authMiddleware, roleGuard("admin", "pak_rt", "bendahara"));

// ─── Dashboard stats ───────────────────────────────────
export const dashboardHandler = async (c: any) => {
  const totalWarga = (sqlite.query("SELECT COUNT(*) AS c FROM warga").get() as any).c;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const iuranBlnIni = sqlite.query(`
    SELECT status, COUNT(*) AS c FROM tagihan WHERE bulan = ? GROUP BY status
  `).all(currentMonth) as { status: string; c: number }[];

  const lunas = iuranBlnIni.find((r) => r.status === "lunas")?.c ?? 0;
  const angsuran = iuranBlnIni.find((r) => r.status === "angsuran")?.c ?? 0;
  const belum = iuranBlnIni.find((r) => r.status === "belum")?.c ?? 0;

  const totalKas = (sqlite.query(
    "SELECT COALESCE(SUM(jumlah_fix),0) AS c FROM tagihan WHERE status = 'lunas'"
  ).get() as any).c;

  const totalTunggakan = (sqlite.query(
    "SELECT COALESCE(SUM(sisa),0) AS c FROM tagihan WHERE status != 'lunas'"
  ).get() as any).c;

  const chartData = sqlite.query(`
    SELECT strftime('%Y-%m', p.paid_at) AS bulan, COALESCE(SUM(p.jumlah_bayar),0) AS total
    FROM pembayaran p
    WHERE p.paid_at >= date('now', '-12 months')
    GROUP BY strftime('%Y-%m', p.paid_at)
    ORDER BY bulan ASC
  `).all() as { bulan: string; total: number }[];

  return c.json({ totalWarga, iuranBulanIni: { lunas, angsuran, belum }, totalKas, totalTunggakan, chartData });
};

// ─── Rekap list ────────────────────────────────────────
app.get("/", async (c) => {
  const bulan = c.req.query("bulan");
  const tahun = c.req.query("tahun");
  const start = c.req.query("start");
  const end = c.req.query("end");
  const page = Math.max(1, parseInt(c.req.query("page") || "1"));
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") || "20")));
  const offset = (page - 1) * limit;

  let where = "WHERE 1=1";
  const params: any[] = [];

  if (bulan) { where += " AND CAST(strftime('%m', p.paid_at) AS INTEGER) = ?"; params.push(parseInt(bulan)); }
  if (tahun) { where += " AND CAST(strftime('%Y', p.paid_at) AS INTEGER) = ?"; params.push(parseInt(tahun)); }
  if (start) { where += " AND p.paid_at >= ?"; params.push(start); }
  if (end) { where += " AND p.paid_at <= ?"; params.push(end); }

  const countRow = sqlite.query(`SELECT COUNT(*) AS c FROM pembayaran p ${where}`).get(...params) as any;
  const total = countRow.c;

  const sumRow = sqlite.query(`SELECT COALESCE(SUM(p.jumlah_bayar),0) AS c FROM pembayaran p ${where}`).get(...params) as any;
  const totalPemasukan = sumRow.c;

  const data = sqlite.query(`
    SELECT p.id, p.jumlah_bayar, p.sisa_setelah, p.metode, p.keterangan, p.admin_id, p.paid_at,
           t.id AS tagihan_id, t.bulan, t.jumlah_fix, t.jumlah_tambahan,
           w.id AS warga_id, w.nama AS warga_nama, w.no_rumah, w.no_kk,
           COALESCE(a.nama, '') AS admin_nama
    FROM pembayaran p
    JOIN tagihan t ON p.tagihan_id = t.id
    JOIN warga w ON t.warga_id = w.id
    LEFT JOIN admin a ON p.admin_id = a.id
    ${where}
    ORDER BY p.paid_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset) as any[];

  return c.json({
    data: data.map((r) => ({
      id: r.id, jumlahBayar: r.jumlah_bayar, sisaSetelah: r.sisa_setelah,
      metode: r.metode, keterangan: r.keterangan, adminId: r.admin_id, adminNama: r.admin_nama,
      paidAt: r.paid_at, tagihanId: r.tagihan_id, bulan: r.bulan,
      jumlahFix: r.jumlah_fix, jumlahTambahan: r.jumlah_tambahan,
      wargaId: r.warga_id, wargaNama: r.warga_nama, wargaNoRumah: r.warga_no_rumah, wargaNoKK: r.warga_no_kk,
    })),
    total, totalPemasukan, page, limit,
  });
});

// ─── Export CSV ────────────────────────────────────────
app.get("/export", async (c) => {
  const bulan = c.req.query("bulan");
  const tahun = c.req.query("tahun");
  const start = c.req.query("start");
  const end = c.req.query("end");

  let where = "WHERE 1=1";
  const params: any[] = [];

  if (bulan) { where += " AND CAST(strftime('%m', p.paid_at) AS INTEGER) = ?"; params.push(parseInt(bulan)); }
  if (tahun) { where += " AND CAST(strftime('%Y', p.paid_at) AS INTEGER) = ?"; params.push(parseInt(tahun)); }
  if (start) { where += " AND p.paid_at >= ?"; params.push(start); }
  if (end) { where += " AND p.paid_at <= ?"; params.push(end); }

  const rows = sqlite.query(`
    SELECT p.jumlah_bayar, p.sisa_setelah, p.metode, p.keterangan, p.paid_at,
           t.bulan, w.nama AS warga_nama, w.no_rumah, COALESCE(a.nama, '') AS admin_nama
    FROM pembayaran p
    JOIN tagihan t ON p.tagihan_id = t.id
    JOIN warga w ON t.warga_id = w.id
    LEFT JOIN admin a ON p.admin_id = a.id
    ${where}
    ORDER BY p.paid_at DESC
  `).all(...params) as any[];

  const header = "No,Tanggal,Warga,No Rumah,Bulan,Jumlah Bayar,Sisa,Metode,Admin\n";
  const lines = rows.map((r, i) =>
    `${i+1},"${r.paid_at || ''}","${r.warga_nama}","${r.no_rumah}","${r.bulan}",${r.jumlah_bayar},${r.sisa_setelah},"${r.metode}","${r.admin_nama}"`
  );
  const csv = "\uFEFF" + header + lines.join("\n");

  c.header("Content-Type", "text/csv; charset=utf-8");
  c.header("Content-Disposition", `attachment; filename="rekap-keuangan-${new Date().toISOString().slice(0,10)}.csv"`);
  return c.body(csv);
});

export default app;
