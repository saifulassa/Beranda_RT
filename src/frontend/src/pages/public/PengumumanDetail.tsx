import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPengumumanPublikDetail, type PengumumanPublik } from '../../lib/api';

export default function PengumumanDetail() {
  const { id } = useParams();
  const [n, setN] = useState<PengumumanPublik | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!id) return;
    getPengumumanPublikDetail(parseInt(id)).then(setN).catch(e => setErr(e.message));
  }, [id]);

  if (err) return <div className="text-center py-12"><div className="text-[#f85149] mb-2">{err}</div><Link to="/pengumuman" className="text-[#1f6feb] hover:underline">← Kembali</Link></div>;
  if (!n) return <div className="text-center py-12 text-[#8b949e]">Memuat...</div>;

  return (
    <article className="max-w-3xl">
      <Link to="/pengumuman" className="text-sm text-[#1f6feb] hover:underline mb-4 inline-block">← Daftar Pengumuman</Link>
      <h1 className="text-2xl font-bold mb-2">{n.judul}</h1>
      <div className="text-sm text-[#8b949e] mb-6">
        {new Date(n.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
      <div className="text-base leading-relaxed whitespace-pre-wrap">{n.isi}</div>
    </article>
  );
}