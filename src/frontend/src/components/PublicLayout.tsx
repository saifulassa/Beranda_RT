import { Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getSettingPublik, type SettingPublik } from '../lib/api';

const NAV = [
  { to: '/', label: 'Beranda' },
  { to: '/pengumuman', label: 'Pengumuman' },
  { to: '/cek-iuran', label: 'Cek Iuran' },
  { to: '/tentang', label: 'Tentang' },
];

export default function PublicLayout() {
  const [s, setS] = useState<SettingPublik | null>(null);
  const loc = useLocation();

  useEffect(() => {
    getSettingPublik().then(r => setS(r.data)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#0d1117] text-gray-200">
      {/* Navbar */}
      <nav className="border-b border-[#30363d] bg-[#161b22]">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
          <Link to="/" className="font-bold text-lg text-[#e6edf3] whitespace-nowrap">
            {s?.nama_rt || 'Beranda RT'}
          </Link>
          <div className="flex gap-1">
            {NAV.map(n => (
              <Link
                key={n.to}
                to={n.to}
                className={`px-3 py-1.5 rounded text-sm transition-colors ${
                  loc.pathname === n.to
                    ? 'bg-[#1f6feb] text-white'
                    : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d]'
                }`}
              >
                {n.label}
              </Link>
            ))}
            <a href="/login" className="ml-2 px-3 py-1.5 rounded text-sm border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d] transition-colors">
              Login
            </a>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#30363d] bg-[#161b22] text-sm text-[#8b949e] py-6">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between gap-2">
          <div>
            <div className="font-semibold text-[#e6edf3]">{s?.nama_rt || 'Beranda RT'}</div>
            <div>{s?.alamat || ''}</div>
          </div>
          <div className="text-right sm:text-left">
            {s?.rt_kontak && <div>Kontak: {s.rt_kontak}</div>}
          </div>
        </div>
      </footer>
    </div>
  );
}