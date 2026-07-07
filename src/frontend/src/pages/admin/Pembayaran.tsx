import { useEffect, useState } from 'react';
import { getWarga, getTagihan, createBulkPembayaran, type Warga, type Tagihan } from '../../lib/api';

export default function PembayaranPage() {
  const [warga, setWarga] = useState<Warga[]>([]);
  const [selectedWarga, setSelectedWarga] = useState('');
  const [tagihan, setTagihan] = useState<Tagihan[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Per-tagihan form state
  const [amounts, setAmounts] = useState<Record<number, string>>({});
  const [metode, setMetode] = useState('tunai');
  const [selected, setSelected] = useState<Set<number>>(new Set());

  useEffect(() => {
    getWarga({ limit: 999 }).then(r => setWarga(r.data)).catch(() => {});
  }, []);

  const loadTagihan = async (wargaId: string) => {
    if (!wargaId) { setTagihan([]); return; }
    setLoading(true);
    try {
      const r = await getTagihan({ search: '', page: 1, limit: 999 });
      const filtered = r.data.filter(t => t.wargaId === parseInt(wargaId) && t.status !== 'lunas');
      setTagihan(filtered);
      // Reset form
      setAmounts({});
      setSelected(new Set());
    } catch (e) { setMsg({ ok: false, text: 'Gagal ambil tagihan' }); }
    setLoading(false);
  };

  const toggleTagihan = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const setAmount = (id: number, val: string) => {
    setAmounts(prev => ({ ...prev, [id]: val }));
    if (!selected.has(id) && parseFloat(val) > 0) {
      setSelected(new Set([...selected, id]));
    }
  };

  const handleSubmit = async () => {
    if (selected.size === 0) { setMsg({ ok: false, text: 'Pilih minimal 1 tagihan' }); return; }

    const items = [...selected].map(id => {
      const t = tagihan.find(x => x.id === id)!;
      const bayar = parseFloat(amounts[id] || String(t.sisa));
      return {
        tagihan_id: id,
        jumlah_bayar: Math.min(bayar, t.sisa),
        metode,
      };
    });

    setLoading(true);
    try {
      const res = await createBulkPembayaran(items);
      setMsg({ ok: true, text: `${res.created} pembayaran berhasil dicatat` });
      loadTagihan(selectedWarga);
    } catch (e: any) {
      setMsg({ ok: false, text: e.message || 'Gagal' });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Bayar Tagihan</h1>

      {msg && (
        <div className={`p-3 rounded-lg ${msg.ok ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
          {msg.text}
          <button className="ml-2 text-sm underline" onClick={() => setMsg(null)}>tutup</button>
        </div>
      )}

      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm text-gray-400 mb-1">Pilih Warga</label>
          <select
            className="w-full px-3 py-2 bg-[#161b22] border border-[#30363d] rounded-lg text-white"
            value={selectedWarga}
            onChange={e => { setSelectedWarga(e.target.value); loadTagihan(e.target.value); }}
          >
            <option value="">-- Pilih warga --</option>
            {warga.map(w => (
              <option key={w.id} value={w.id}>{w.nama} ({w.no_rumah})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Metode</label>
          <select
            className="px-3 py-2 bg-[#161b22] border border-[#30363d] rounded-lg text-white"
            value={metode}
            onChange={e => setMetode(e.target.value)}
          >
            <option value="tunai">Tunai</option>
            <option value="transfer">Transfer</option>
          </select>
        </div>
      </div>

      {loading && <p className="text-gray-400">Loading...</p>}

      {tagihan.length > 0 && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#30363d] text-gray-400 text-left">
                  <th className="p-2 w-10">#</th>
                  <th className="p-2">Bulan</th>
                  <th className="p-2 text-right">Pokok</th>
                  <th className="p-2 text-right">Tambahan</th>
                  <th className="p-2 text-right">Total</th>
                  <th className="p-2 text-right">Sisa</th>
                  <th className="p-2 text-right">Bayar</th>
                </tr>
              </thead>
              <tbody>
                {tagihan.map(t => {
                  const amt = amounts[t.id] ?? '';
                  return (
                    <tr key={t.id} className="border-b border-[#21262d] hover:bg-[#161b22]/50">
                      <td className="p-2">
                        <input
                          type="checkbox"
                          checked={selected.has(t.id)}
                          onChange={() => toggleTagihan(t.id)}
                          className="accent-[#3fb950]"
                        />
                      </td>
                      <td className="p-2">{t.bulan}</td>
                      <td className="p-2 text-right">{t.jumlahFix.toLocaleString()}</td>
                      <td className="p-2 text-right">{t.jumlahTambahan > 0 ? t.jumlahTambahan.toLocaleString() : '-'}</td>
                      <td className="p-2 text-right font-medium">{t.jumlahTotal.toLocaleString()}</td>
                      <td className="p-2 text-right text-yellow-400">{t.sisa.toLocaleString()}</td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          min="0"
                          max={t.sisa}
                          placeholder={String(t.sisa)}
                          value={amt}
                          onChange={e => setAmount(t.id, e.target.value)}
                          className="w-28 px-2 py-1 bg-[#0d1117] border border-[#30363d] rounded text-right text-white text-sm"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">
              {selected.size} tagihan dipilih — total bayar:{' '}
              <strong className="text-white">
                {[...selected].reduce((sum, id) => {
                  const t = tagihan.find(x => x.id === id)!;
                  const amt = parseFloat(amounts[id] || '0') || t.sisa;
                  return sum + Math.min(amt, t.sisa);
                }, 0).toLocaleString()}
              </strong>
            </span>
            <button
              onClick={handleSubmit}
              disabled={loading || selected.size === 0}
              className="ml-auto px-4 py-2 bg-[#238636] text-white rounded-lg hover:bg-[#2ea043] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Proses...' : 'Simpan Pembayaran'}
            </button>
          </div>
        </>
      )}

      {selectedWarga && !loading && tagihan.length === 0 && (
        <p className="text-gray-500 py-8 text-center">Semua tagihan warga ini sudah lunas</p>
      )}
    </div>
  );
}
