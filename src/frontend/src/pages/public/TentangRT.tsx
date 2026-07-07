import { useEffect, useState } from 'react';
import { getSettingPublik, type SettingPublik } from '../../lib/api';

export default function TentangRT() {
  const [s, setS] = useState<SettingPublik | null>(null);

  useEffect(() => {
    getSettingPublik().then(r => setS(r.data)).catch(() => {});
  }, []);

  if (!s) return <div className="text-center py-12 text-[#8b949e]">Memuat...</div>;

  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="text-2xl font-bold">ℹ️ Tentang</h1>

      <div className="p-6 rounded-lg border border-[#30363d] bg-[#161b22] space-y-4">
        <div>
          <div className="text-sm text-[#8b949e]">Nama</div>
          <div className="font-semibold">{s.nama_rt}</div>
        </div>
        {s.alamat && (
          <div>
            <div className="text-sm text-[#8b949e]">Alamat</div>
            <div>{s.alamat}</div>
          </div>
        )}
        {s.rt_kontak && (
          <div>
            <div className="text-sm text-[#8b949e]">Kontak</div>
            <div>{s.rt_kontak}</div>
          </div>
        )}
        {s.rt_tagline && (
          <div>
            <div className="text-sm text-[#8b949e]">Tagline</div>
            <div className="italic">{s.rt_tagline}</div>
          </div>
        )}
      </div>

      <div className="text-sm text-[#8b949e] p-6 rounded-lg border border-[#30363d] bg-[#161b22]">
        <p>Sistem Informasi Manajemen RT untuk pengelolaan data warga, tagihan iuran, pembayaran, dan pengumuman.</p>
        <p className="mt-2">Dibangun dengan ❤️ oleh pengurus RT.</p>
      </div>
    </div>
  );
}