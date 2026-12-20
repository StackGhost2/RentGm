import { Bell, Menu, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import RentGMLogo from '../common/RentGMLogo';
import { useDemoSession } from '../../data/demoSession';
import { useConversations } from '../../data/conversations';
import { useViewings } from '../../data/viewings';

interface ProviderTopbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

function ProviderTopbar({
  isSidebarOpen,
  onToggleSidebar,
}: ProviderTopbarProps) {
  const session = useDemoSession();
  const conversations = useConversations();
  const viewings = useViewings();
  const name = session?.name ?? 'Provider';
  const unreadMessages = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);
  const pendingViewings = viewings.filter((viewing) => viewing.status === 'Pending').length;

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

      <div className="provider-topbar-actions">
        <Link
          to="/provider/viewings"
          className="provider-topbar-icon"
          aria-label={pendingViewings > 0 ? `Viewing requests, ${pendingViewings} pending` : 'Viewing requests'}
        >
          <Bell size={19} aria-hidden="true" />
          {pendingViewings > 0 && <span className="provider-topbar-dot" aria-hidden="true" />}
        </Link>
        <Link
          to="/provider/messages"
          className="provider-topbar-icon"
          aria-label={unreadMessages > 0 ? `Messages, ${unreadMessages} unread` : 'Messages'}
        >
          <MessageCircle size={19} aria-hidden="true" />
          {unreadMessages > 0 && <span className="provider-topbar-dot" aria-hidden="true" />}
        </Link>
        <Link
          to="/provider/profile"
          className="provider-topbar-profile"
          aria-label={`${name} profile`}
        >
          <span className="provider-topbar-avatar" aria-hidden="true">
            {name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
          </span>
          <span className="provider-topbar-profile-name">{name}</span>
        </Link>
      </div>
    </header>
  );
}

export default ProviderTopbar;
