import {
  BadgeCheck,
  Building2,
  Flag,
  LayoutDashboard,
  LogOut,
  UsersRound,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { clearDemoSession, useDemoSession } from '../../data/demoSession';
import { adminInitials } from '../../pages/Admin/adminFormat';

const adminLinks = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Users', path: '/admin/users', icon: UsersRound },
  { label: 'Properties', path: '/admin/properties', icon: Building2 },
  { label: 'Verifications', path: '/admin/verifications', icon: BadgeCheck },
  { label: 'Reports', path: '/admin/reports', icon: Flag },
];

interface AdminSidebarProps {
  onNavigate?: () => void;
}

function AdminSidebar({ onNavigate }: AdminSidebarProps) {
  const session = useDemoSession();
  const name = session?.name ?? 'Administrator';

  return (
    <aside className="admin-sidebar" id="admin-sidebar">
      <span className="admin-nav-section">Management</span>
      <nav className="admin-nav" aria-label="Admin main navigation">
        {adminLinks.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin/dashboard'}
            className={({ isActive }) =>
              `admin-nav-link${isActive ? ' active' : ''}`
            }
            onClick={onNavigate}
          >
            <span className="admin-nav-icon" aria-hidden="true">
              <item.icon size={19} strokeWidth={2} />
            </span>
            <span className="admin-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <div className="admin-sidebar-user">
          <span className="admin-header-avatar" aria-hidden="true">{adminInitials(name)}</span>
          <span>
            <strong>{name}</strong>
            <small>Administrator</small>
          </span>
        </div>
        <Link to="/login" className="admin-website-link" onClick={() => clearDemoSession()}>
          <LogOut size={18} aria-hidden="true" />
          Log out
        </Link>
      </div>
    </aside>
  );
}

export default AdminSidebar;
