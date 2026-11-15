import "./App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import SiteFooter from "./components/layout/SiteFooter";
import AppRoutes from "./routes/AppRoutes";

const AppContent = () => {
  const { pathname } = useLocation();
  const [apiError, setApiError] = useState('');
  const isPortalPage =
    /^\/(customer|admin|provider|dashboard)(\/|$)/.test(pathname) ||
    /^\/(login|register)(\/|$)/.test(pathname);

  useEffect(() => {
    const handleApiError = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === 'string') {
        setApiError(event.detail);
      }
    };
    window.addEventListener('rentgm-api-error', handleApiError);
    return () => window.removeEventListener('rentgm-api-error', handleApiError);
  }, []);

  return (
    <>
      {apiError && (
        <p role="alert" style={{ position: 'fixed', zIndex: 1000, bottom: 16, left: 16, maxWidth: 480, padding: 16, background: '#fff', color: '#9b1c1c', border: '1px solid #9b1c1c', borderRadius: 8 }}>
          {apiError} Some account data may be unavailable. Check your connection and try again.
        </p>
      )}
      {!isPortalPage && <Navbar />}
      <AppRoutes />
      {!isPortalPage && <SiteFooter />}
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
