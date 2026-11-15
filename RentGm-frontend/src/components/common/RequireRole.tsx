import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { PortalRole } from '../../data/demoSession';
import {
  useDemoSession,
  useDemoSessionInitialized,
  useDemoSessionInitializationError,
} from '../../data/demoSession';

interface RequireRoleProps {
  role: PortalRole;
  children: ReactNode;
}

function RequireRole({ role, children }: RequireRoleProps) {
  const location = useLocation();
  const session = useDemoSession();
  const isSessionInitialized = useDemoSessionInitialized();
  const sessionError = useDemoSessionInitializationError();
  if (!isSessionInitialized) {
    return <p role="status">Checking your RentGM session...</p>;
  }
  if (sessionError) {
    return (
      <main role="alert" style={{ maxWidth: 640, margin: '12vh auto', padding: 24 }}>
        <h1>Could not verify your session</h1>
        <p>{sessionError}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Retry connection
        </button>
      </main>
    );
  }
  if (!session || session.role !== role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export default RequireRole;
