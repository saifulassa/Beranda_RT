import { useEffect, useState } from 'react';
import {
  getTagihan, createTagihan, updateTagihan, deleteTagihan, generateBulkTagihan,
  getWarga, type Tagihan, type Warga,
} from '../../lib/api';
import Modal from '../../components/Modal';
import { Plus, Download, Search, Pencil, Trash2, Loader2 } from 'lucide-react';

export default function TagihanPage() {
  const [data, setData] = useState<Tagihan[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [search, setSearch] = useState('');
  const [bulan, setBulan] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [formWargaId, setFormWargaId] = useState('');
  const [formBulan, setFormBulan] = useState('');
  const [formTambahan, setFormTambahan] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Generate bulk
  const [bulkBulan, setBulkBulan] = useState(new Date().toISOString().slice(0, 7));
  const [bulkResult, setBulkResult] = useState<{ created: number; skipped: number } | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  // Delete confirm
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteNama, setDeleteNama] = useState('');

  // Warga list for dropdown
  const [wargaList, setWargaList] = useState<Warga[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getTagihan({ search, bulan: bulan || undefined, status: statusFilter || undefined, page, limit });
      setData(res.data);
      setTotal(res.total);
    } catch (e: any) {
      alert(e.message);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [page, bulan, statusFilter]);
  useEffect(() => {
    setPage(1);
    fetchData();
  }, [search]);

  const totalPages = Math.ceil(total / limit);

  const openAdd = async () => {
    const w = await getWarga({}).catch(() => ({ data: [] as Warga[] }));
    setWargaList(w.data);
    setModalMode('add');
    setFormWargaId('');
    setFormBulan(new Date().toISOString().slice(0, 7));
    setFormTambahan('');
    setEditId(null);
  };

  const openEdit = async (t: Tagihan) => {
    setEditId(t.id);
    setFormWargaId(String(t.warga_id));
    setFormBulan(t.bulan);
    setFormTambahan(String(t.jumlah_tambahan || ''));
    setModalMode('edit');
  };

  const handleSubmit = async () => {
    if (modalMode === 'add' && !formWargaId) return alert('Pilih warga');
    if (!formBulan) return alert('Isi bulan');
    setFormLoading(true);
    try {
      if (modalMode === 'add') {
        await createTagihan({
          warga_id: parseInt(formWargaId),
          bulan: formBulan,
          jumlah_tambahan: parseFloat(formTambahan) || 0,
        });
      } else if (editId) {
        await updateTagihan(editId, { jumlah_tambahan: parseFloat(formTambahan) || 0 });
      }
      setModalMode(null);
      fetchData();
    } catch (e: any) {
      alert(e.message);
    }
    setFormLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteTagihan(deleteId);
      setDeleteId(null);
      fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleGenerateBulk = async () => {
    if (!bulkBulan || !/^\d{4}-\d{2}$/.test(bulkBulan)) return alert('Format bulan: YYYY-MM');
    setBulkLoading(true);
    setBulkResult(null);
    try {
      const res = await generateBulkTagihan(bulkBulan);
      setBulkResult({ created: res.created, skipped: res.skipped });
      fetchData();
    } catch (e: any) {
      alert(e.message);
    }
    setBulkLoading(false);
  };

  const statusBadge = (s: string) => {
    const cls = s === 'lunas' ? 'bg-green-100 text-green-700'
      : s === 'angsuran' ? 'bg-yellow-100 text-yellow-700'
      : 'bg-gray-100 text-gray-500';
    return <span className={`px-2 py-0.5 rounded text-xs font-medium ${cls}`}>{s}</span>;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Tagihan Iuran</h1>
        <button onClick={openAdd} className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
          <Plus size={16} /> Tambah
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-2.5 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari warga..." className="w-full pl-8 pr-3 py-1.5 border rounded text-sm" />
        </div>
        <input type="month" value={bulan} onChange={e => setBulan(e.target.value)} className="border rounded px-3 py-1.5 text-sm" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-3 py-1.5 text-sm">
          <option value="">Semua status</option>
          <option value="belum">Belum</option>
          <option value="angsuran">Angsuran</option>
          <option value="lunas">Lunas</option>
        </select>

        {/* Generate bulk */}
        <div className="flex gap-1 items-center ml-auto">
          <input type="month" value={bulkBulan} onChange={e => setBulkBulan(e.target.value)} className="border rounded px-3 py-1.5 text-sm" />
          <button onClick={handleGenerateBulk} disabled={bulkLoading} className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50">
            {bulkLoading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Generate
          </button>
        </div>
      </div>

      {bulkResult && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
          ✅ Generate {bulkResult.created} tagihan baru, {bulkResult.skipped} sudah ada.
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto border rounded">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-3 font-medium">Warga</th>
              <th className="text-left p-3 font-medium">Bulan</th>
              <th className="text-right p-3 font-medium">Fix</th>
              <th className="text-right p-3 font-medium">Tambahan</th>
              <th className="text-right p-3 font-medium">Total</th>
              <th className="text-right p-3 font-medium">Sisa</th>
              <th className="text-center p-3 font-medium">Status</th>
              <th className="text-center p-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="p-6 text-center text-gray-400">Loading...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={8} className="p-6 text-center text-gray-400">Belum ada tagihan</td></tr>
            ) : data.map(t => (
              <tr key={t.id} className="border-b hover:bg-gray-50">
                <td className="p-3">{t.warga_nama}{t.warga_no_rumah ? ` (${t.warga_no_rumah})` : ''}</td>
                <td className="p-3">{t.bulan}</td>
                <td className="p-3 text-right">{t.jumlah_fix.toLocaleString()}</td>
                <td className="p-3 text-right">{t.jumlah_tambahan > 0 ? t.jumlah_tambahan.toLocaleString() : '-'}</td>
                <td className="p-3 text-right font-medium">{t.jumlah_total.toLocaleString()}</td>
                <td className="p-3 text-right">{t.sisa > 0 ? t.sisa.toLocaleString() : '-'}</td>
                <td className="p-3 text-center">{statusBadge(t.status)}</td>
                <td className="p-3 text-center">
                  <div className="flex gap-1 justify-center">
                    <button onClick={() => openEdit(t)} className="p-1 hover:text-blue-600"><Pencil size={16} /></button>
                    <button onClick={() => { setDeleteId(t.id); setDeleteNama(t.warga_nama); }} className="p-1 hover:text-red-600"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4 text-sm">
          <span className="text-gray-500">Total: {total} tagihan</span>
          <div className="flex gap-1">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border rounded disabled:opacity-30">Prev</button>
            <span className="px-3 py-1">{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border rounded disabled:opacity-30">Next</button>
          </div>
        </div>
      )}

      {/* Modal Add / Edit */}
      <Modal open={modalMode !== null} onClose={() => setModalMode(null)} title={modalMode === 'add' ? 'Tambah Tagihan' : 'Edit Tagihan'}>
        {modalMode === 'add' ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500">Warga</label>
              <select value={formWargaId} onChange={e => setFormWargaId(e.target.value)} className="w-full border rounded px-3 py-1.5 text-sm">
                <option value="">-- Pilih --</option>
                {wargaList.map(w => <option key={w.id} value={w.id}>{w.nama} {w.no_rumah ? `(${w.no_rumah})` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500">Bulan</label>
              <input type="month" value={formBulan} onChange={e => setFormBulan(e.target.value)} className="w-full border rounded px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-500">Jumlah Tambahan (opsional)</label>
              <input type="number" value={formTambahan} onChange={e => setFormTambahan(e.target.value)} placeholder="0" className="w-full border rounded px-3 py-1.5 text-sm" />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-sm text-gray-500">Edit tagihan <strong>{formBulan}</strong></div>
            <div>
              <label className="text-xs text-gray-500">Jumlah Tambahan</label>
              <input type="number" value={formTambahan} onChange={e => setFormTambahan(e.target.value)} className="w-full border rounded px-3 py-1.5 text-sm" />
            </div>
          </div>
        )}
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={() => setModalMode(null)} className="px-4 py-1.5 border rounded text-sm">Batal</button>
          <button onClick={handleSubmit} disabled={formLoading} className="px-4 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50">
            {formLoading ? <Loader2 size={16} className="animate-spin inline" /> : 'Simpan'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={deleteId !== null} onClose={() => setDeleteId(null)} title="Hapus Tagihan">
        <p className="text-sm">Yakin mau hapus tagihan <strong>{deleteNama}</strong>?<br />Hanya bisa kalo belum ada pembayaran.</p>
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={() => setDeleteId(null)} className="px-4 py-1.5 border rounded text-sm">Batal</button>
          <button onClick={handleDelete} className="px-4 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
