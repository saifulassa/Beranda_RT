import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../lib/api';

export default function Login() {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login(u, p);
      nav('/admin');
    } catch (x: any) {
      setErr(x.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f1f5f9]">
      <form onSubmit={submit} className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">Beranda RT</h1>
        {err && <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm">{err}</p>}
        <input
          className="w-full border border-gray-300 p-3 rounded-lg mb-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Username"
          value={u}
          onChange={(e) => setU(e.target.value)}
          required
        />
        <input
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          type="password"
          placeholder="Password"
          value={p}
          onChange={(e) => setP(e.target.value)}
          required
        />
        <button
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </div>
  );
}
