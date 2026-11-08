
import { Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import RentGMLogo from '../common/RentGMLogo';

interface AdminHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

function AdminHeader({ isSidebarOpen, onToggleSidebar }: AdminHeaderProps) {
  return (
    <header className="admin-topbar">
      <div className="admin-topbar-brand-group">
        <button
          type="button"
          className="admin-menu-toggle"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          aria-expanded={isSidebarOpen}
          aria-controls="admin-sidebar"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <Link to="/admin/dashboard" className="admin-topbar-brand">
          <RentGMLogo />
        </Link>
      </div>

      <div className="admin-header-profile" aria-label="Signed in as Admin">
        <span className="admin-header-avatar" aria-hidden="true">
          AD
        </span>
        <span className="admin-header-profile-name">Admin</span>
      </div>
    </header>
  );
}

export default AdminHeader;
