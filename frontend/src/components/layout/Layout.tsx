import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useLangStore } from '../../store/langStore';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  const { isAuthenticated } = useAuthStore();
  const { lang } = useLangStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex w-full min-h-screen">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Top Header */}
        <Header />

        {/* Dynamic Route Content */}
        <main className={`p-8 flex-1 flex flex-col gap-8 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
