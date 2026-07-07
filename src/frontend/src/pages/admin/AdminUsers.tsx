import { useEffect, useState } from 'react';
import { getUsers, createUser, updateUser, deleteUser, getMe, type AdminUserFull } from '../../lib/api';

export default function AdminUsers() {
  const [data, setData] = useState<AdminUserFull[]>([]);
  const [myId, setMyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<AdminUserFull | null>(null);
  const [form, setForm] = useState({ username: '', nama: '', password: '', role: 'admin' });

  const load = async () => {
    setLoading(true);
    const [ud, me] = await Promise.all([getUsers(), getMe().catch(() => null)]);
    setData(ud.data);
    setMyId(me?.id ?? null);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEdit(null);
    setForm({ username: '', nama: '', password: '', role: 'admin' });
    setShowModal(true);
  };

  const openEdit = (item: AdminUserFull) => {
    setEdit(item);
    setForm({ username: item.username, nama: item.nama, password: '', role: item.role });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (edit) {
      const p: any = { nama: form.nama, role: form.role };
      if (form.password) p.password = form.password;
      await updateUser(edit.id, p);
    } else {
      await createUser({ username: form.username, nama: form.nama, password: form.password, role: form.role });
    }
    setShowModal(false);
    load();
  };

  const handleDelete = async (id: number) => {
    if (id === myId) { alert('Tidak bisa hapus diri sendiri'); return; }
    if (!confirm(`Hapus user ini?`)) return;
    await deleteUser(id);
    load();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Admin Users</h1>
        <button onClick={openCreate} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">+ Baru</button>
      </div>

      {loading ? <p>Loading...</p> : (
        <div className="overflow-x-auto bg-white rounded shadow">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Username</th>
                <th className="p-3">Nama</th>
                <th className="p-3">Role</th>
                <th className="p-3">Login Terakhir</th>
                <th className="p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className={`border-t hover:bg-gray-50 ${item.id === myId ? 'bg-blue-50' : ''}`}>
                  <td className="p-3 font-medium">{item.username}</td>
                  <td className="p-3">{item.nama}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      item.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      item.role === 'pak_rt' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {item.role}
                    </span>
                  </td>
                  <td className="p-3 text-gray-500">{item.last_login?.slice(0, 16)?.replace('T', ' ') || '-'}</td>
                  <td className="p-3 space-x-2">
                    <button onClick={() => openEdit(item)} className="text-blue-600 hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(item.id)}
                      className={`text-xs hover:underline ${item.id === myId ? 'text-gray-400 cursor-not-allowed' : 'text-red-600'}`}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-gray-400">Belum ada admin</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">{edit ? 'Edit' : 'Buat'} Admin</h2>
            <div className="space-y-3">
              <input placeholder="Username" value={form.username}
                disabled={!!edit}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-100" />
              <input placeholder="Nama" value={form.nama}
                onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm" />
              <input type="password" placeholder={edit ? 'Kosongkan jika tidak ganti password' : 'Password'}
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm" />
              <select value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm">
                <option value="admin">Admin</option>
                <option value="pak_rt">Pak RT</option>
                <option value="bendahara">Bendahara</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded">Batal</button>
              <button onClick={handleSave}
                disabled={!edit && (!form.username || !form.password)}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
