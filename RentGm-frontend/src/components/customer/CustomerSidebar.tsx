import {
  CalendarDays,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Search,
  UserRound,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { clearDemoSession, useDemoSession } from "../../data/demoSession";
import { useConversations } from "../../data/conversations";
import { useNavigate } from "react-router-dom";

const customerLinks = [
  { label: "Dashboard", path: "/customer/dashboard", icon: LayoutDashboard },
  { label: "Browse rentals", path: "/customer/properties", icon: Search },
  { label: "Saved properties", path: "/customer/saved", icon: Heart },
  { label: "Viewing requests", path: "/customer/viewings", icon: CalendarDays },
  { label: "Payments", path: "/customer/payments", icon: CreditCard },
  { label: "Messages", path: "/customer/messages", icon: MessageCircle },
];

const accountLinks = [
  { label: "Profile settings", path: "/customer/profile", icon: UserRound },
];

const CustomerSidebar = () => {
  const navigate = useNavigate();
  const session = useDemoSession();
  const conversations = useConversations();
  const name = session?.name ?? "";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const unreadMessages = conversations.reduce(
    (total, conversation) => total + conversation.unreadCount,
    0,
  );

  const renderLink = (item: (typeof customerLinks)[number]) => (
    <NavLink
      key={item.path}
      to={item.path}
      end={item.path !== "/customer/properties"}
      className={({ isActive }) =>
        `customer-nav-item${isActive ? " active" : ""}`
      }
    >
      <item.icon size={19} aria-hidden="true" />
      <span>{item.label}</span>
      {item.path === "/customer/messages" && unreadMessages > 0 ? (
        <span
          className="customer-nav-badge"
          aria-label={`${unreadMessages} unread`}
        >
          {unreadMessages}
        </span>
      ) : null}
    </NavLink>
  );

  return (
    <aside className="customer-sidebar" id="customer-sidebar">
      <nav className="customer-nav" aria-label="Customer main navigation">
        <span className="customer-nav-label">Menu</span>
        {customerLinks.map(renderLink)}
        <span className="customer-nav-label">Account</span>
        {accountLinks.map(renderLink)}
      </nav>

      <div className="customer-sidebar-bottom">
        <Link
          to="/customer/profile"
          className="customer-profile customer-profile-link"
        >
          <div className="customer-avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <h3>{name}</h3>
            <p>Renter</p>
          </div>
        </Link>

        <button
          type="button"
          className="customer-logout"
          onClick={() => {
            clearDemoSession();
            navigate("/login", { replace: true });
          }}
        >
          <LogOut size={18} aria-hidden="true" />
          Log out
        </button>
      </div>
    </aside>
  );
};

export default CustomerSidebar;
