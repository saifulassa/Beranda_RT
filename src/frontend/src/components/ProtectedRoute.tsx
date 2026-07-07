import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getMe, type AdminUser } from '../lib/api';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null | 'loading'>('loading');

  useEffect(() => {
    getMe().then((u) => setUser(u));
  }, []);

  if (user === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Memuat...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
