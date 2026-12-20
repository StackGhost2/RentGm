import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import CustomerSidebar from './CustomerSidebar';
import CustomerTopbar from './CustomerTopbar';
import '../../pages/Customer/Customer.css';
import '../../pages/Customer/CustomerPages.css';

const MOBILE_QUERY = '(max-width: 900px)';
const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;

const CustomerLayout = () => {
  const { pathname } = useLocation();
  // Desktop starts with the sidebar visible; on small screens it is an off-canvas drawer.
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => !isMobileViewport());

  // Close the drawer after navigating on small screens.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    if (isMobileViewport()) setIsSidebarOpen(false);
  }

  return (
    <main className="customer-dashboard">
      <CustomerTopbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
      />

      <div
        className={`customer-layout${isSidebarOpen ? ' customer-layout--sidebar-open' : ' customer-layout--sidebar-hidden'}`}
      >
        {isSidebarOpen && (
          <div
            className="customer-sidebar-backdrop"
            aria-hidden="true"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        <CustomerSidebar />

        <section className="customer-main">
          <div className="customer-main-inner">
            <Outlet />
          </div>
        </section>
      </div>
    </main>
  );
};

export default CustomerLayout;
