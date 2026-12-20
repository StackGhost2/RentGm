import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ProviderSidebar from './ProviderSidebar';
import ProviderTopbar from './ProviderTopbar';
import '../../pages/Provider/Provider.css';

const MOBILE_QUERY = '(max-width: 900px)';

function ProviderLayout() {
  const { pathname } = useLocation();
  // Desktop: the sidebar can be collapsed. Mobile: it is an off-canvas drawer.
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerPath, setDrawerPath] = useState(pathname);

  if (drawerPath !== pathname) {
    setDrawerPath(pathname);
    setIsDrawerOpen(false);
  }

  const isMobile = () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;

  const toggleSidebar = () => {
    if (isMobile()) setIsDrawerOpen((open) => !open);
    else setIsSidebarOpen((open) => !open);
  };

  return (
    <main className="provider-dashboard provider-layout">
      <ProviderTopbar
        isSidebarOpen={isDrawerOpen || isSidebarOpen}
        onToggleSidebar={toggleSidebar}
      />

      <div
        className={`provider-workspace${isSidebarOpen ? '' : ' provider-workspace--sidebar-hidden'}${isDrawerOpen ? ' provider-workspace--drawer-open' : ''}`}
      >
        {isDrawerOpen && (
          <div className="provider-drawer-backdrop" onClick={() => setIsDrawerOpen(false)} aria-hidden="true" />
        )}
        <ProviderSidebar />
        <section className="provider-content">
          <Outlet />
        </section>
      </div>
    </main>
  );
}

export default ProviderLayout;
