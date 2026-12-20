import type { ReactNode } from 'react';
import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import '../../pages/Admin/Admin.css';

interface AdminLayoutProps {
  children: ReactNode;
}

const MOBILE_QUERY = '(max-width: 900px)';
const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;

function AdminLayout({ children }: AdminLayoutProps) {
  // Desktop starts with the sidebar visible; on phones it is an off-canvas drawer that starts closed.
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => !isMobileViewport());

  const closeOnMobile = () => {
    if (isMobileViewport()) setIsSidebarOpen(false);
  };

  return (
    <div className="admin-layout">
      <AdminHeader
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
      />

      <div
        className={`admin-workspace${
          isSidebarOpen ? ' admin-workspace--sidebar-open' : ' admin-workspace--sidebar-hidden'
        }`}
      >
        <AdminSidebar onNavigate={closeOnMobile} />
        {isSidebarOpen && (
          <div className="admin-sidebar-backdrop" aria-hidden="true" onClick={() => setIsSidebarOpen(false)} />
        )}

        <main className="admin-main">
          <div className="admin-page-content">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
