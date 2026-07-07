import { useEffect, useState } from 'react';
import { getWarga, createWarga, updateWarga, deleteWarga, type Warga } from '../../lib/api';
import Modal from '../../components/Modal';
import { Plus, Search, Pencil, Trash2, Loader2, AlertTriangle } from 'lucide-react';

const emptyForm = { nama: '', nik: '', no_kk: '', no_rumah: '', no_telp: '', alamat: '' };

export default function WargaPage() {
  const [data, setData] = useState<Warga[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const limit = 20;

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const [delId, setDelId] = useState<number | null>(null);
  const [delName, setDelName] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [delErr, setDelErr] = useState('');

  const fetchData = async (p: number, s: string) => {
    setLoading(true);
    const res = await getWarga({ search: s, page: p, limit });
    setData(res.data);
    setTotal(res.total);
    setLoading(false);
  };

  useEffect(() => { fetchData(page, q); }, [page, q]);

  const onSearch = () => { setPage(1); setQ(search); };

  const openAdd = () => { setEditId(null); setForm(emptyForm); setErr(''); setModalOpen(true); };
  const openEdit = (w: Warga) => {
    setEditId(w.id);
    setForm({ nama: w.nama, nik: w.nik || '', no_kk: w.no_kk || '', no_rumah: w.no_rumah || '', no_telp: w.no_telp || '', alamat: w.alamat || '' });
    setErr('');
    setModalOpen(true);
  };

  const submitForm = async () => {
    if (!form.nama.trim()) { setErr('Nama wajib diisi'); return; }
    setSaving(true); setErr('');
    try {
      if (editId) await updateWarga(editId, form);
      else await createWarga(form);
      setModalOpen(false);
      fetchData(page, q);
    } catch (e: any) { setErr(e.message); }
    setSaving(false);
  };

  const confirmDelete = async () => {
    if (!delId) return;
    setDeleting(true); setDelErr('');
    try {
      await deleteWarga(delId);
      setDelId(null);
      fetchData(page, q);
    } catch (e: any) { setDelErr(e.message); }
    setDeleting(false);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      {/* ─── Header ─────────────────── */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Warga</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
          <Plus size={16} /> Tambah Warga
        </button>
      </div>

      {/* ─── Search ─────────────────── */}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onSearch()}
            placeholder="Cari nama / alamat / no. rumah..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button onClick={onSearch} className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-300">Cari</button>
      </div>

      {/* ─── Table ──────────────────── */}
      {loading ? (
        <div className="text-gray-500 py-8 text-center">Memuat...</div>
      ) : data.length === 0 ? (
        <div className="text-gray-400 py-8 text-center">Belum ada data warga</div>
      ) : (
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Nama</th>
              <th className="text-left px-4 py-3 font-medium">NIK</th>
              <th className="text-left px-4 py-3 font-medium">No. KK</th>
              <th className="text-left px-4 py-3 font-medium">No. Rumah</th>
              <th className="text-left px-4 py-3 font-medium">No. Telp</th>
              <th className="text-left px-4 py-3 font-medium">Alamat</th>
              <th className="text-right px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map(w => (
              <tr key={w.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{w.nama}</td>
                <td className="px-4 py-3 text-gray-600">{w.nik || '-'}</td>
                <td className="px-4 py-3 text-gray-600">{w.no_kk || '-'}</td>
                <td className="px-4 py-3 text-gray-600">{w.no_rumah || '-'}</td>
                <td className="px-4 py-3 text-gray-600">{w.no_telp || '-'}</td>
                <td className="px-4 py-3 text-gray-600 max-w-[200px] truncate">{w.alamat || '-'}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button onClick={() => openEdit(w)} className="text-blue-600 hover:text-blue-800 mr-3" title="Edit">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => { setDelId(w.id); setDelName(w.nama); setDelErr(''); }} className="text-red-500 hover:text-red-700" title="Hapus">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 text-sm">
            <span className="text-gray-500">Total: {total} warga</span>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 rounded border disabled:opacity-30 hover:bg-gray-100">Prev</button>
              <span className="px-3 py-1 text-gray-700">{page} / {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 rounded border disabled:opacity-30 hover:bg-gray-100">Next</button>
            </div>
          </div>
        )}
      </div>
      )}

      {/* ─── Modal Form ─────────────── */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Warga' : 'Tambah Warga'}>
        <div className="space-y-4">
          {[
            { key: 'nama', label: 'Nama *', required: true },
            { key: 'nik', label: 'NIK' },
            { key: 'no_kk', label: 'No. KK' },
            { key: 'no_rumah', label: 'No. Rumah' },
            { key: 'no_telp', label: 'No. Telp' },
            { key: 'alamat', label: 'Alamat' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              {f.key === 'alamat' ? (
                <textarea
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  value={(form as any)[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                />
              ) : (
                <input
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={(form as any)[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                />
              )}
            </div>
          ))}
          {err && <p className="text-red-500 text-sm">{err}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border rounded hover:bg-gray-50">Batal</button>
            <button onClick={submitForm} disabled={saving} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {editId ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </div>
      </Modal>

      {/* ─── Delete Confirm ──────────── */}
      <Modal open={delId !== null} onClose={() => setDelId(null)} title="Konfirmasi Hapus">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-red-500 mt-0.5" size={20} />
            <p className="text-sm text-gray-700">
              Yakin hapus warga <strong>{delName}</strong>? Tindakan ini tidak bisa dibatalkan.
            </p>
          </div>
          {delErr && <p className="text-red-500 text-sm">{delErr}</p>}
          <div className="flex justify-end gap-2">
            <button onClick={() => setDelId(null)} className="px-4 py-2 text-sm border rounded hover:bg-gray-50">Batal</button>
            <button onClick={confirmDelete} disabled={deleting} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 disabled:opacity-50">
              {deleting && <Loader2 size={16} className="animate-spin" />}
              Hapus
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
