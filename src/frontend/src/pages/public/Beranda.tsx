import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSettingPublik, getPengumumanPublik, type SettingPublik, type PengumumanPublik } from '../../lib/api';

export default function Beranda() {
  const [s, setS] = useState<SettingPublik | null>(null);
  const [news, setNews] = useState<PengumumanPublik[]>([]);

  useEffect(() => {
    getSettingPublik().then(r => setS(r.data)).catch(() => {});
    getPengumumanPublik(1, 3).then(r => setNews(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-16">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#e6edf3] mb-3">
          Selamat Datang di {s?.nama_rt || 'Beranda RT'}
        </h1>
        {s?.rt_tagline && <p className="text-lg text-[#8b949e] max-w-xl mx-auto">{s.rt_tagline}</p>}
        {s?.alamat && <p className="mt-2 text-sm text-[#8b949e]">{s.alamat}</p>}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/cek-iuran" className="block p-6 rounded-lg border border-[#30363d] bg-[#161b22] hover:border-[#1f6feb] transition-colors">
          <div className="text-lg font-semibold mb-1">💰 Cek Iuran</div>
          <div className="text-sm text-[#8b949e]">Lihat tagihan iuran bulanan & histori pembayaran</div>
        </Link>
        <Link to="/pengumuman" className="block p-6 rounded-lg border border-[#30363d] bg-[#161b22] hover:border-[#1f6feb] transition-colors">
          <div className="text-lg font-semibold mb-1">📢 Pengumuman</div>
          <div className="text-sm text-[#8b949e]">Informasi terbaru dari pengurus RT</div>
        </Link>
        <Link to="/tentang" className="block p-6 rounded-lg border border-[#30363d] bg-[#161b22] hover:border-[#1f6feb] transition-colors">
          <div className="text-lg font-semibold mb-1">ℹ️ Tentang RT</div>
          <div className="text-sm text-[#8b949e]">Profil & informasi kontak RT</div>
        </Link>
      </div>

      {/* Latest News */}
      {news.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">📰 Pengumuman Terbaru</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {news.map(n => (
              <Link key={n.id} to={`/pengumuman/${n.id}`} className="block p-4 rounded-lg border border-[#30363d] bg-[#161b22] hover:border-[#1f6feb] transition-colors">
                <div className="font-semibold text-sm mb-2 line-clamp-2">{n.judul}</div>
                <div className="text-xs text-[#8b949e]">{new Date(n.created_at).toLocaleDateString('id-ID')}</div>
              </Link>
            ))}
          </div>
          <Link to="/pengumuman" className="inline-block mt-3 text-sm text-[#1f6feb] hover:underline">Lihat semua →</Link>
        </div>
      )}

      {/* Stats */}
      <div className="text-center py-8 text-sm text-[#8b949e] border-t border-[#30363d]">
        Sistem Informasi Iuran & Manajemen RT — {s?.nama_rt || ''}
      </div>
    </div>
  );
}