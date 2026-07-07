import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPengumumanPublik, type PengumumanPublik } from '../../lib/api';

export default function PengumumanList() {
  const [data, setData] = useState<PengumumanPublik[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 10;

  const load = async (p: number) => {
    setLoading(true);
    try {
      const r = await getPengumumanPublik(p, limit);
      setData(r.data);
      setTotal(r.total);
      setPage(p);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(1); }, []);
  const pages = Math.ceil(total / limit);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">📢 Pengumuman</h1>
      {loading ? (
        <div className="text-center py-12 text-[#8b949e]">Memuat...</div>
      ) : data.length === 0 ? (
        <div className="text-center py-12 text-[#8b949e]">Belum ada pengumuman</div>
      ) : (
        <div className="space-y-4">
          {data.map(n => (
            <Link key={n.id} to={`/pengumuman/${n.id}`} className="block p-5 rounded-lg border border-[#30363d] bg-[#161b22] hover:border-[#1f6feb] transition-colors">
              <div className="font-semibold text-lg mb-1">{n.judul}</div>
              <div className="text-sm text-[#8b949e]">
                {new Date(n.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className="mt-2 text-sm text-[#8b949e] line-clamp-2">{n.isi}</div>
            </Link>
          ))}
        </div>
      )}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} onClick={() => load(i + 1)}
              className={`px-3 py-1 rounded text-sm ${page === i + 1 ? 'bg-[#1f6feb] text-white' : 'bg-[#21262d] text-[#8b949e] hover:text-white'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}