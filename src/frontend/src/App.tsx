import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Setting from './pages/admin/Setting';
import Warga from './pages/admin/Warga';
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
        <Route path="/admin/tagihan" element={<ProtectedRoute><AdminLayout><div className="text-gray-500 py-8 text-center">Tagihan — coming soon</div></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/rekap" element={<ProtectedRoute><AdminLayout><div className="text-gray-500 py-8 text-center">Rekap — coming soon</div></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/pengumuman" element={<ProtectedRoute><AdminLayout><div className="text-gray-500 py-8 text-center">Pengumuman — coming soon</div></AdminLayout></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
