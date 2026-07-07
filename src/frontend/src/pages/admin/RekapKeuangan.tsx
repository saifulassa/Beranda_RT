import { useEffect, useState } from 'react';
import { getRekap, exportRekapCSV, type RekapItem } from '../../lib/api';

export default function RekapKeuangan() {
  const [data, setData] = useState<RekapItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPemasukan, setTotalPemasukan] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [bulan, setBulan] = useState('');
  const [tahun, setTahun] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    setLoading(true);
    try {
      const r = await getRekap({ bulan: bulan || undefined, tahun: tahun || undefined, page, limit });
      setData(r.data);
      setTotal(r.total);
      setTotalPemasukan(r.totalPemasukan);
    } catch (e) {
      console.error('Rekap fetch error', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, [page, bulan, tahun]);

  const totalPages = Math.ceil(total / limit);

  function handleExport() {
    exportRekapCSV({ bulan: bulan || undefined, tahun: tahun || undefined });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Rekap Keuangan</h1>
        <button
          onClick={handleExport}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
        >
          ↓ Export CSV
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3 items-end flex-wrap bg-white rounded-lg shadow-sm p-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Bulan</label>
          <select
            value={bulan}
            onChange={(e) => { setBulan(e.target.value); setPage(1); }}
            className="border rounded px-3 py-1.5 text-sm"
          >
            <option value="">Semua</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                {['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][i]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Tahun</label>
          <select
            value={tahun}
            onChange={(e) => { setTahun(e.target.value); setPage(1); }}
            className="border rounded px-3 py-1.5 text-sm"
          >
            <option value="">Semua</option>
            {Array.from({ length: 5 }, (_, i) => (
              <option key={i} value={String(new Date().getFullYear() - i)}>
                {new Date().getFullYear() - i}
              </option>
            ))}
          </select>
        </div>
        <div className="text-sm text-gray-600 ml-auto">
          <span className="font-semibold">Total Pemasukan:</span>{' '}
          <span className="text-green-700 font-bold">Rp {totalPemasukan.toLocaleString('id-ID')}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
        {loading ? (
          <div className="text-gray-500 py-8 text-center">Memuat...</div>
        ) : data.length === 0 ? (
          <div className="text-gray-500 py-8 text-center">Belum ada data pembayaran</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b text-left">
                <th className="p-3 font-medium text-gray-600">No</th>
                <th className="p-3 font-medium text-gray-600">Tanggal</th>
                <th className="p-3 font-medium text-gray-600">Warga</th>
                <th className="p-3 font-medium text-gray-600">No Rumah</th>
                <th className="p-3 font-medium text-gray-600">Bulan</th>
                <th className="p-3 font-medium text-gray-600 text-right">Jumlah</th>
                <th className="p-3 font-medium text-gray-600 text-right">Sisa</th>
                <th className="p-3 font-medium text-gray-600">Metode</th>
                <th className="p-3 font-medium text-gray-600">Admin</th>
              </tr>
            </thead>
            <tbody>
              {data.map((pm, i) => (
                <tr key={pm.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 text-gray-500">{(page - 1) * limit + i + 1}</td>
                  <td className="p-3 whitespace-nowrap">{pm.paidAt?.slice(0, 10)}</td>
                  <td className="p-3 font-medium">{pm.wargaNama}</td>
                  <td className="p-3 text-gray-500">{pm.wargaNoRumah || '-'}</td>
                  <td className="p-3">{pm.bulan}</td>
                  <td className="p-3 text-right font-medium text-green-700">
                    Rp {pm.jumlahBayar.toLocaleString('id-ID')}
                  </td>
                  <td className="p-3 text-right text-gray-500">
                    {pm.sisaSetelah > 0 ? `Rp ${pm.sisaSetelah.toLocaleString('id-ID')}` : '-'}
                  </td>
                  <td className="p-3 capitalize">{pm.metode}</td>
                  <td className="p-3 text-gray-500">{pm.adminNama || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 rounded border text-sm disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="px-3 py-1 text-sm text-gray-600">
            {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 rounded border text-sm disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
