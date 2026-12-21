import {
  Building2,
  CalendarDays,
  CreditCard,
  Home,
  LogOut,
  MessageCircle,
  Search,
  Plus,
  UserRound,
} from 'lucide-react';
import { NavLink, Link } from 'react-router-dom';
import { clearDemoSession, useDemoSession } from '../../data/demoSession';
import { useConversations } from '../../data/conversations';
import { useViewings } from '../../data/viewings';
import { useNavigate } from 'react-router-dom';

const providerLinks = [
  { label: 'Dashboard', path: '/provider/dashboard', icon: Home, end: true },
  { label: 'My Properties', path: '/provider/properties', icon: Building2, end: true },
  { label: 'Viewings', path: '/provider/viewings', icon: CalendarDays, end: true },
  { label: 'Payments', path: '/provider/payments', icon: CreditCard, end: true },
  { label: 'Messages', path: '/provider/messages', icon: MessageCircle, end: true },
  { label: 'Profile', path: '/provider/profile', icon: UserRound, end: true },
];

function ProviderSidebar() {
  const navigate = useNavigate();
  const session = useDemoSession();
  const viewings = useViewings();
  const conversations = useConversations();
  const name = session?.name ?? 'Provider';
  const pendingViewings = viewings.filter((viewing) => viewing.status === 'Pending').length;
  const unreadMessages = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2);

  return (
    <aside className="provider-sidebar" id="provider-sidebar">
      <Link to="/provider/properties/add" className="ui-btn ui-btn--primary provider-sidebar-cta">
        <Plus size={18} aria-hidden="true" />
        Add property
      </Link>
      <p className="provider-sidebar-label">Manage</p>
      <nav className="provider-sidebar-nav" aria-label="Provider navigation">
        {providerLinks.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            title={item.label}
            className={({ isActive }) =>
              `provider-nav-item${isActive ? ' active' : ''}`
            }
          >
            <span className="provider-nav-icon" aria-hidden="true">
              <item.icon size={18} strokeWidth={2} />
            </span>
            <span className="provider-nav-label">{item.label}</span>
            {(item.path === '/provider/viewings' ? pendingViewings : item.path === '/provider/messages' ? unreadMessages : 0) > 0 && (
              <span className="provider-nav-badge">
                {item.path === '/provider/viewings' ? pendingViewings : unreadMessages}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="provider-sidebar-bottom">
        <Link to="/properties" className="provider-browse-link">
          <Search size={17} aria-hidden="true" />
          Browse public listings
        </Link>
        <Link to="/provider/profile" className="provider-profile provider-profile-link">
          <div className="provider-avatar">{initials.toUpperCase()}</div>
          <div>
            <h3>{name}</h3>
            <span>Property Owner</span>
          </div>
        </Link>
        <button type="button" className="provider-signout" onClick={() => {
          clearDemoSession();
          navigate('/login', { replace: true });

        }}>
          <LogOut size={17} aria-hidden="true" />
          Log out
        </button>
      </div>
    </aside>
  );
}

export default ProviderSidebar;
