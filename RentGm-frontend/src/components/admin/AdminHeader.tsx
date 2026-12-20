import { Bell, ExternalLink, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import RentGMLogo from '../common/RentGMLogo';
import { useDemoSession } from '../../data/demoSession';
import { adminInitials } from '../../pages/Admin/adminFormat';

interface AdminHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

function AdminHeader({ isSidebarOpen, onToggleSidebar }: AdminHeaderProps) {
  const session = useDemoSession();
  const name = session?.name ?? 'Administrator';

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
        <span className="admin-topbar-tag">Admin</span>
      </div>

      <div className="admin-topbar-actions">
        <Link to="/" className="admin-icon-button" aria-label="View public site" title="View public site">
          <ExternalLink size={18} aria-hidden="true" />
        </Link>
        <Link to="/admin/reports" className="admin-icon-button" aria-label="Open reports" title="Reports">
          <Bell size={18} aria-hidden="true" />
        </Link>

        <div className="admin-header-profile" aria-label={`Signed in as ${name}`}>
          <span className="admin-header-avatar" aria-hidden="true">
            {adminInitials(name)}
          </span>
          <span className="admin-header-profile-text">
            <strong>{name}</strong>
            <span>Administrator</span>
          </span>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
