import { useEffect, useState } from 'react';
import { getPembayaran, type Pembayaran } from '../../lib/api';

export default function HistoryPembayaranPage() {
  const [data, setData] = useState<Pembayaran[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);

  // Filters
  const [wargaFilter, setWargaFilter] = useState('');
  const [bulanFilter, setBulanFilter] = useState('');
  const [metodeFilter, setMetodeFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getPembayaran({
        warga_id: wargaFilter ? parseInt(wargaFilter) : undefined,
        bulan: bulanFilter || undefined,
        metode: metodeFilter || undefined,
        page, limit,
      });
      setData(res.data);
      setTotal(res.total);
    } catch (e: any) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [page, bulanFilter, metodeFilter, wargaFilter]);

  const totalPages = Math.ceil(total / limit);

  const metodeBadge = (m: string) => {
    const cls = m === 'tunai' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700';
    return <span className={`px-2 py-0.5 rounded text-xs font-medium ${cls}`}>{m}</span>;
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Histori Pembayaran</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="month"
          value={bulanFilter}
          onChange={e => { setBulanFilter(e.target.value); setPage(1); }}
          placeholder="Filter bulan"
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="text"
          value={wargaFilter}
          onChange={e => { setWargaFilter(e.target.value); setPage(1); }}
          placeholder="ID warga..."
          className="border rounded px-3 py-1.5 text-sm w-24"
        />
        <select
          value={metodeFilter}
          onChange={e => { setMetodeFilter(e.target.value); setPage(1); }}
          className="border rounded px-3 py-1.5 text-sm"
        >
          <option value="">Semua metode</option>
          <option value="tunai">Tunai</option>
          <option value="transfer">Transfer</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-3 font-medium">Tgl</th>
              <th className="text-left p-3 font-medium">Warga</th>
              <th className="text-left p-3 font-medium">Bulan</th>
              <th className="text-right p-3 font-medium">Bayar</th>
              <th className="text-right p-3 font-medium">Sisa</th>
              <th className="text-center p-3 font-medium">Metode</th>
              <th className="text-left p-3 font-medium">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="p-6 text-center text-gray-400">Loading...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={7} className="p-6 text-center text-gray-400">Belum ada pembayaran</td></tr>
            ) : data.map(pm => (
              <tr key={pm.id} className="border-b hover:bg-gray-50">
                <td className="p-3 whitespace-nowrap">{pm.paidAt?.slice(0, 10)}</td>
                <td className="p-3">{pm.wargaNama}{pm.wargaNoRumah ? ` (${pm.wargaNoRumah})` : ''}</td>
                <td className="p-3">{pm.tagihanBulan}</td>
                <td className="p-3 text-right font-medium">{pm.jumlahBayar.toLocaleString()}</td>
                <td className="p-3 text-right">{pm.sisaSetelah.toLocaleString()}</td>
                <td className="p-3 text-center">{metodeBadge(pm.metode)}</td>
                <td className="p-3 text-gray-500 max-w-[200px] truncate">{pm.keterangan || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4 text-sm">
          <span className="text-gray-500">Total: {total} pembayaran</span>
          <div className="flex gap-1">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border rounded disabled:opacity-30">Prev</button>
            <span className="px-3 py-1">{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border rounded disabled:opacity-30">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
