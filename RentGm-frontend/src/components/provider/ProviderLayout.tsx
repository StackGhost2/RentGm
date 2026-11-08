import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import ProviderSidebar from './ProviderSidebar';
import ProviderTopbar from './ProviderTopbar';
import '../../pages/Provider/Provider.css';

function ProviderLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <main className="provider-dashboard provider-layout">
      <ProviderTopbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
      />

      <div
        className={`provider-workspace${isSidebarOpen ? '' : ' provider-workspace--sidebar-hidden'}`}
      >
        <ProviderSidebar />
        <section className="provider-content">
          <Outlet />
        </section>
      </div>
    </main>
  );
}

export default ProviderLayout;
