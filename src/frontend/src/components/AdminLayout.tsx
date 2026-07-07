import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMe, logout, type AdminUser } from '../lib/api';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const nav = useNavigate();

  useEffect(() => {
    getMe().then(setUser);
  }, []);

  const handleLogout = async () => {
    await logout();
    nav('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#f1f5f9]">
      {/* sidebar */}
      <aside className="w-64 bg-[#0f172a] text-white flex flex-col">
        <div className="p-5 text-lg font-bold border-b border-gray-700">Beranda RT</div>
        <nav className="flex-1 p-4 space-y-1">
          <a href="/admin" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Dashboard</a>
          <a href="/admin/setting" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Setting RT</a>
          <a href="/admin/warga" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Warga</a>
          <a href="/admin/tagihan" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Tagihan</a>
          <a href="/admin/pembayaran" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Bayar</a>
          <a href="/admin/history-pembayaran" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Histori Bayar</a>
          <a href="/admin/rekap" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Rekap</a>
          <a href="/admin/pengumuman" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Pengumuman</a>
          {user?.role === 'admin' && <a href="/admin/users" className="block px-4 py-2 rounded hover:bg-[#1e293b] text-sm">Admin</a>}
        </nav>
        <div className="p-4 border-t border-gray-700">
          {user && <div className="text-xs text-gray-400 mb-2">{user.nama} ({user.role})</div>}
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 rounded hover:bg-red-700 text-sm text-red-300"
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* main */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
