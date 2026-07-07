import { useEffect, useState } from 'react';
import {
  getPengumuman, createPengumuman, updatePengumuman, deletePengumuman,
  type Pengumuman,
} from '../../lib/api';

export default function AdminPengumuman() {
  const [data, setData] = useState<Pengumuman[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<Pengumuman | null>(null);
  const [form, setForm] = useState({ judul: '', isi: '', status: 'draft' });
  const [loading, setLoading] = useState(true);

  const load = async (p = page) => {
    setLoading(true);
    const r = await getPengumuman(p, 20);
    setData(r.data);
    setTotal(r.total);
    setPage(r.page);
    setLoading(false);
  };

  useEffect(() => { load(1); }, []);

  const openCreate = () => {
    setEdit(null);
    setForm({ judul: '', isi: '', status: 'draft' });
    setShowModal(true);
  };

  const openEdit = (item: Pengumuman) => {
    setEdit(item);
    setForm({ judul: item.judul, isi: item.isi, status: item.status });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (edit) {
      await updatePengumuman(edit.id, form);
    } else {
      await createPengumuman(form);
    }
    setShowModal(false);
    load(page);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus pengumuman ini?')) return;
    await deletePengumuman(id);
    load(1);
  };

  const toggleStatus = async (item: Pengumuman) => {
    const s = item.status === 'published' ? 'draft' : 'published';
    await updatePengumuman(item.id, { status: s });
    load(page);
  };

  const totalPages = Math.ceil(total / 20);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Pengumuman</h1>
        <button onClick={openCreate} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">+ Baru</button>
      </div>

      {loading ? <p>Loading...</p> : (
        <>
          <div className="overflow-x-auto bg-white rounded shadow">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-3">Judul</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item.id} className="border-t hover:bg-gray-50">
                    <td className="p-3 font-medium">{item.judul}</td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleStatus(item)}
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          item.status === 'published'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {item.status === 'published' ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="p-3 text-gray-500">{item.created_at?.slice(0, 10)}</td>
                    <td className="p-3 space-x-2">
                      <button onClick={() => openEdit(item)} className="text-blue-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline text-xs">Hapus</button>
                    </td>
                  </tr>
                ))}
                {data.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-400">Belum ada pengumuman</td></tr>}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex gap-2 mt-4 justify-center">
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} onClick={() => load(i + 1)}
                  className={`px-3 py-1 rounded text-sm ${page === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">{edit ? 'Edit' : 'Buat'} Pengumuman</h2>
            <div className="space-y-3">
              <input
                placeholder="Judul"
                value={form.judul}
                onChange={e => setForm(f => ({ ...f, judul: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <textarea
                placeholder="Isi"
                rows={6}
                value={form.isi}
                onChange={e => setForm(f => ({ ...f, isi: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded">Batal</button>
              <button onClick={handleSave} disabled={!form.judul || !form.isi}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
