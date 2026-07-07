import { useState } from 'react';
import { cekIuran, type WargaCek, type TagihanCek, type PembayaranCek } from '../../lib/api';

export default function CekIuran() {
  const [nama, setNama] = useState('');
  const [noRumah, setNoRumah] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [warga, setWarga] = useState<WargaCek[]>([]);
  const [tagihan, setTagihan] = useState<TagihanCek[]>([]);
  const [pembayaran, setPembayaran] = useState<PembayaranCek[]>([]);

  const cari = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !noRumah.trim()) return;
    setLoading(true); setErr('');
    try {
      const r = await cekIuran(nama.trim(), noRumah.trim());
      setWarga(r.warga);
      setTagihan(r.tagihan);
      setPembayaran(r.pembayaran);
    } catch (e: any) {
      setErr(e.message);
    }
    setLoading(false);
  };

  const statusBadge = (s: string) => {
    const m: Record<string, string> = { belum: 'bg-[#3d1f00] text-[#e09b13]', angsuran: 'bg-[#002f4f] text-[#45b7d1]', lunas: 'bg-[#003820] text-[#3fb950]' };
    return <span className={`px-2 py-0.5 rounded text-xs font-medium ${m[s] || ''}`}>{s}</span>;
  };

  const bayarPerTagihan = (tagihanId: number) => pembayaran.filter(p => p.tagihan_id === tagihanId);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-2">💰 Cek Iuran</h1>
      <p className="text-sm text-[#8b949e] mb-6">Masukkan nama dan nomor rumah untuk mengecek tagihan iuran bulanan.</p>

      <form onSubmit={cari} className="flex flex-wrap gap-3 mb-6">
        <input value={nama} onChange={e => setNama(e.target.value)} placeholder="Nama" required
          className="flex-1 min-w-[180px] px-3 py-2 rounded bg-[#161b22] border border-[#30363d] text-sm text-[#e6edf3] placeholder-[#6e7681]" />
        <input value={noRumah} onChange={e => setNoRumah(e.target.value)} placeholder="No. Rumah" required
          className="w-40 px-3 py-2 rounded bg-[#161b22] border border-[#30363d] text-sm text-[#e6edf3] placeholder-[#6e7681]" />
        <button type="submit" disabled={loading}
          className="px-5 py-2 rounded bg-[#1f6feb] hover:bg-[#1f6feb]/90 text-white text-sm font-medium disabled:opacity-50">
          {loading ? 'Mencari...' : 'Cari'}
        </button>
      </form>

      {err && <div className="text-[#f85149] text-sm mb-4">{err}</div>}

      {warga.length > 0 && (
        <>
          {warga.map(w => (
            <div key={w.id} className="mb-6 p-4 rounded-lg border border-[#30363d] bg-[#161b22]">
              <div className="font-semibold mb-1">{w.nama}</div>
              {w.nik && <div className="text-xs text-[#8b949e]">NIK: {w.nik}</div>}
              {w.alamat && <div className="text-xs text-[#8b949e]">Alamat: {w.alamat}</div>}
            </div>
          ))}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-[#30363d]">
                  <th className="py-2 pr-3">Bulan</th>
                  <th className="py-2 pr-3">Jumlah</th>
                  <th className="py-2 pr-3">Sisa</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Histori</th>
                </tr>
              </thead>
              <tbody>
                {tagihan.map(t => {
                  const bayar = bayarPerTagihan(t.id);
                  return (
                    <tr key={t.id} className="border-b border-[#21262d]">
                      <td className="py-2 pr-3">{t.bulan}</td>
                      <td className="py-2 pr-3">Rp {Intl.NumberFormat('id-ID').format(t.jumlah_fix + t.jumlah_tambahan)}</td>
                      <td className="py-2 pr-3">Rp {Intl.NumberFormat('id-ID').format(t.sisa)}</td>
                      <td className="py-2 pr-3">{statusBadge(t.status)}</td>
                      <td className="py-2">
                        {bayar.length > 0 ? (
                          <details className="text-xs">
                            <summary className="cursor-pointer text-[#1f6feb]">{bayar.length}x bayar</summary>
                            <ul className="mt-1 space-y-1">
                              {bayar.map(p => (
                                <li key={p.id} className="text-[#8b949e]">
                                  Rp {Intl.NumberFormat('id-ID').format(p.jumlah_bayar)} — {p.metode} ({new Date(p.paid_at).toLocaleDateString('id-ID')})
                                </li>
                              ))}
                            </ul>
                          </details>
                        ) : <span className="text-[#6e7681]">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {warga.length === 0 && tagihan.length === 0 && (
            <div className="text-center py-8 text-[#8b949e]">
              Tidak ada data tagihan untuk warga ini.
            </div>
          )}
        </>
      )}

      {!loading && warga.length === 0 && !err && tagihan.length === 0 && (
        <div className="text-center py-12 text-[#8b949e]">
          Masukkan nama & nomor rumah untuk mengecek iuran.
        </div>
      )}
    </div>
  );
}