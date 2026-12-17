import {
  CalendarDays,
  CreditCard,
  Heart,
  Home,
  MessageCircle,
  Search,
  UserRound,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { clearDemoSession, useDemoSession } from '../../data/demoSession';
import { useConversations } from '../../data/conversations';

const customerLinks = [
  { label: 'Dashboard', path: '/customer/dashboard', icon: Home },
  { label: 'Properties', path: '/customer/properties', icon: Search },
  { label: 'Saved Properties', path: '/customer/saved', icon: Heart },
  { label: 'Viewing Requests', path: '/customer/viewings', icon: CalendarDays },
  { label: 'Payments', path: '/customer/payments', icon: CreditCard },
  { label: 'Messages', path: '/customer/messages', icon: MessageCircle },
  { label: 'Profile Settings', path: '/customer/profile', icon: UserRound },
];

const CustomerSidebar = () => {
  const session = useDemoSession();
  const conversations = useConversations();
  const name = session?.name ?? '';
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2);
  const unreadMessages = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);

  return (
    <aside className="customer-sidebar" id="customer-sidebar">
      <nav className="customer-nav" aria-label="Customer main navigation">
        {customerLinks.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `customer-nav-item${isActive ? ' active' : ''}`
            }
          >
            <item.icon size={17} aria-hidden="true" />
            {item.label}
            {item.path === '/customer/messages' && unreadMessages > 0 ? (
              <span className="customer-nav-badge">{unreadMessages}</span>
            ) : null}
          </NavLink>
        ))}
      </nav>

      <div className="customer-sidebar-bottom">
        <Link to="/customer/profile" className="customer-profile customer-profile-link">
          <div className="customer-avatar">{initials}</div>

          <div>
            <h3>{name}</h3>
            <p>Customer</p>
          </div>
        </Link>

        <button type="button" className="customer-logout" onClick={() => {
          clearDemoSession();
          window.location.assign('/login');
        }}>
          ← &nbsp; Log Out
        </button>
      </div>
    </aside>
  );
};

export default CustomerSidebar;
