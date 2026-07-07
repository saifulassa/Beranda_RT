import { useEffect, useState } from 'react';
import { getStats } from '../lib/api';

interface Stats {
  total_warga: number;
  total_kk: number;
  pemasukan_bulan_ini: number;
  pengeluaran_bulan_ini: number;
  saldo_bulan_ini: number;
}

export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => { getStats().then(setS); }, []);

  const cards = s ? [
    { label: 'Total Warga', value: s.total_warga, color: 'bg-blue-600' },
    { label: 'Total KK', value: s.total_kk, color: 'bg-green-600' },
    { label: 'Pemasukan Bulan Ini', value: `Rp ${s.pemasukan_bulan_ini.toLocaleString('id-ID')}`, color: 'bg-emerald-600' },
    { label: 'Pengeluaran Bulan Ini', value: `Rp ${s.pengeluaran_bulan_ini.toLocaleString('id-ID')}`, color: 'bg-orange-600' },
    { label: 'Saldo Bulan Ini', value: `Rp ${s.saldo_bulan_ini.toLocaleString('id-ID')}`, color: 'bg-indigo-600' },
  ] : [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {!s ? (
        <div className="text-gray-500">Memuat...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map(c => (
            <div key={c.label} className="bg-white rounded-lg shadow-sm p-5">
              <div className={`w-3 h-3 rounded-full ${c.color} mb-2`} />
              <div className="text-2xl font-bold text-gray-800">{c.value}</div>
              <div className="text-sm text-gray-500 mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
