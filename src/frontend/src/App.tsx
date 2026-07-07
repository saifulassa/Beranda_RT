import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Setting from './pages/admin/Setting';
import Warga from './pages/admin/Warga';
import Tagihan from './pages/admin/Tagihan';
import Pembayaran from './pages/admin/Pembayaran';
import HistoryPembayaran from './pages/admin/HistoryPembayaran';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/setting" element={<ProtectedRoute><AdminLayout><Setting /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/warga" element={<ProtectedRoute><AdminLayout><Warga /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/tagihan" element={<ProtectedRoute><AdminLayout><Tagihan /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/pembayaran" element={<ProtectedRoute><AdminLayout><Pembayaran /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/history-pembayaran" element={<ProtectedRoute><AdminLayout><HistoryPembayaran /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/rekap" element={<ProtectedRoute><AdminLayout><div className="text-gray-500 py-8 text-center">Rekap — coming soon</div></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/pengumuman" element={<ProtectedRoute><AdminLayout><div className="text-gray-500 py-8 text-center">Pengumuman — coming soon</div></AdminLayout></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
