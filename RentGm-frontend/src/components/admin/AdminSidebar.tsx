
import {
  BadgeCheck,
  Building2,
  FileBarChart,
  Home,
  UsersRound,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { clearDemoSession } from '../../data/demoSession';

const adminLinks = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: Home },
  { label: 'User Management', path: '/admin/users', icon: UsersRound },
  { label: 'Property Management', path: '/admin/properties', icon: Building2 },
  { label: 'Verifications', path: '/admin/verifications', icon: BadgeCheck },
  { label: 'Reports', path: '/admin/reports', icon: FileBarChart },
];

function AdminSidebar() {
  return (
    <aside className="admin-sidebar" id="admin-sidebar">
      <nav className="admin-nav" aria-label="Admin main navigation">
        {adminLinks.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin/dashboard'}
            className={({ isActive }) =>
              `admin-nav-link${isActive ? ' active' : ''}`
            }
            aria-label={item.label}
            title={item.label}
          >
            <span className="admin-nav-icon" aria-hidden="true">
              <item.icon size={18} strokeWidth={2} />
            </span>
            <span className="admin-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <Link to="/login" className="admin-website-link" onClick={() => clearDemoSession()}>
          ↪ Log Out
        </Link>
      </div>
    </aside>
  );
}

export default AdminSidebar;
