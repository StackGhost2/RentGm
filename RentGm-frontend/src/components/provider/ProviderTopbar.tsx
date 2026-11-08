import { Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import RentGMLogo from '../common/RentGMLogo';
import { useProviderDatabase } from '../../data/providerDatabase';

interface ProviderTopbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

function ProviderTopbar({
  isSidebarOpen,
  onToggleSidebar,
}: ProviderTopbarProps) {
  const { profile } = useProviderDatabase();
  const name = profile.fullName;

  return (
    <header className="provider-topbar">
      <div className="provider-topbar-brand-group">
        <button
          type="button"
          className="provider-menu-toggle"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          aria-expanded={isSidebarOpen}
          aria-controls="provider-sidebar"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <Link to="/provider/dashboard" className="provider-topbar-brand">
          <RentGMLogo />
        </Link>
      </div>

      <Link
        to="/provider/profile"
        className="provider-topbar-profile"
        aria-label={`${name} profile`}
      >
        <span className="provider-topbar-avatar" aria-hidden="true">
          {name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
        </span>
        <span className="provider-topbar-profile-name">{name}</span>
      </Link>
    </header>
  );
}

export default ProviderTopbar;
