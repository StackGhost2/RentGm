import { Heart, Menu, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import RentGMLogo from '../common/RentGMLogo';
import { useCustomerDatabase } from '../../data/customerDatabase';

interface CustomerTopbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

const CustomerTopbar = ({
  isSidebarOpen,
  onToggleSidebar,
}: CustomerTopbarProps) => {
  const { profile } = useCustomerDatabase();
  const initials = profile.fullName.split(' ').map((part) => part[0]).join('').slice(0, 2);

  return (
    <header className="customer-topbar">
      <div className="customer-topbar-brand-group">
        <button
          type="button"
          className="customer-menu-toggle"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          aria-expanded={isSidebarOpen}
          aria-controls="customer-sidebar"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <Link to="/" className="customer-topbar-brand">
          <RentGMLogo />
        </Link>
      </div>

      <nav className="customer-topbar-actions" aria-label="Quick actions">
        <Link to="/customer/properties" aria-label="Search properties">
          <Search size={18} />
        </Link>
        <Link to="/customer/saved" aria-label="Saved properties">
          <Heart size={18} />
        </Link>
        <Link
          to="/customer/profile"
          className="customer-topbar-avatar"
          aria-label="Your profile"
        >
          {initials}
        </Link>
      </nav>
    </header>
  );
};

export default CustomerTopbar;
