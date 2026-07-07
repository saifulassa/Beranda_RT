import { useEffect, useState } from 'react';
import { getDashboard, type DashboardData } from '../../lib/api';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function AdminDashboard() {
  const [d, setD] = useState<DashboardData | null>(null);

  useEffect(() => { getDashboard().then(setD); }, []);

  if (!d) return <div className="text-gray-500 py-8 text-center">Memuat...</div>;

  const bulan = [
    'Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'
  ];

  // Fill missing months with 0
  const allMonths: string[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
    allMonths.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`);
  }

  const chartMap = new Map(d.chartData.map((c) => [c.bulan, c.total]));
  const labels = allMonths.map((m) => {
    const [y, mo] = m.split('-');
    return `${bulan[parseInt(mo) - 1]} ${y}`;
  });
  const values = allMonths.map((m) => chartMap.get(m) ?? 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Warga" value={d.totalWarga} color="blue" />
        <StatCard
          label="Iuran Bulan Ini"
          value={`${d.iuranBulanIni.lunas}/${d.iuranBulanIni.belum + d.iuranBulanIni.angsuran}/${d.iuranBulanIni.belum + d.iuranBulanIni.lunas + d.iuranBulanIni.angsuran}`}
          sub={`Lunas ${d.iuranBulanIni.lunas} · Angsuran ${d.iuranBulanIni.angsuran} · Belum ${d.iuranBulanIni.belum}`}
          color="emerald"
        />
        <StatCard label="Total Kas" value={`Rp ${d.totalKas.toLocaleString('id-ID')}`} color="indigo" />
        <StatCard label="Total Tunggakan" value={`Rp ${d.totalTunggakan.toLocaleString('id-ID')}`} color="red" />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-lg shadow-sm p-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Pemasukan 12 Bulan Terakhir</h2>
        <div className="max-h-72">
          <Bar
            data={{
              labels,
              datasets: [{
                label: 'Pemasukan (Rp)',
                data: values,
                backgroundColor: '#1f6feb',
                borderRadius: 4,
              }],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: (ctx) => `Rp ${(ctx.raw as number).toLocaleString('id-ID')}`,
                  },
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: (v) => `Rp ${(v as number).toLocaleString('id-ID')}`,
                  },
                },
              },
            }}
            height={250}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-600',
    emerald: 'bg-emerald-600',
    indigo: 'bg-indigo-600',
    red: 'bg-red-600',
  };
  return (
    <div className="bg-white rounded-lg shadow-sm p-5">
      <div className={`w-3 h-3 rounded-full ${colors[color] || 'bg-gray-400'} mb-2`} />
      <div className="text-2xl font-bold text-gray-800">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}
