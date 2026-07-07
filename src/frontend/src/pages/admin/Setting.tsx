import { useEffect, useState } from 'react';
import { getSetting, saveSetting, type Setting } from '../../lib/api';
import { Save, Loader2 } from 'lucide-react';

export default function SettingPage() {
  const [data, setData] = useState<Setting>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    getSetting().then(d => { setData(d); setLoading(false); });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await saveSetting(data);
      setMsg('Disimpan ✅');
      setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('Gagal simpan ❌'); }
    setSaving(false);
  };

  if (loading) return <div className="text-gray-500">Memuat...</div>;

  const fields: { key: string; label: string; type?: string }[] = [
    { key: 'rt_nama', label: 'Nama RT' },
    { key: 'rt_alamat', label: 'Alamat Kantor RT' },
    { key: 'rt_kontak', label: 'Kontak RT' },
    { key: 'iuran_fix', label: 'Iuran Wajib (Rp)', type: 'number' },
    { key: 'no_rekening', label: 'No. Rekening' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Setting RT</h1>

      <div className="bg-white rounded-lg shadow-sm p-6 max-w-xl space-y-4">
        {fields.map(f => (
          <div key={f.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
            <input
              type={f.type || 'text'}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={data[f.key] || ''}
              onChange={e => setData(p => ({ ...p, [f.key]: e.target.value }))}
            />
          </div>
        ))}

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={save}
            disabled={saving}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Simpan
          </button>
          {msg && <span className="text-sm text-green-600">{msg}</span>}
        </div>
      </div>
    </div>
  );
}
