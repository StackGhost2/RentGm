import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import CustomerSidebar from './CustomerSidebar';
import CustomerTopbar from './CustomerTopbar';
import '../../pages/Customer/Customer.css';
import '../../pages/Customer/CustomerPages.css';

const CustomerLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <main className="customer-dashboard">
      <CustomerTopbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
      />

      <div
        className={`customer-layout${isSidebarOpen ? '' : ' customer-layout--sidebar-hidden'}`}
      >
        <CustomerSidebar />

        <section className="customer-main">
          <Outlet />
        </section>
      </div>
    </main>
  );
};

export default CustomerLayout;
