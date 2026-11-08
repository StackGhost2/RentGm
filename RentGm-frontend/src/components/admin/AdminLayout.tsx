
import type { ReactNode } from 'react';
import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import '../../pages/Admin/Admin.css';

interface AdminLayoutProps {
  children: ReactNode;
}

function AdminLayout({ children }: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="admin-layout">
      <AdminHeader
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
      />

      <div
        className={`admin-workspace${
          isSidebarOpen ? '' : ' admin-workspace--sidebar-hidden'
        }`}
      >
        <AdminSidebar />

        <main className="admin-main">
          <div className="admin-page-content">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
