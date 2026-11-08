import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { PortalRole } from '../../data/demoSession';
import { useDemoSession } from '../../data/demoSession';

interface RequireRoleProps {
  role: PortalRole;
  children: ReactNode;
}

function RequireRole({ role, children }: RequireRoleProps) {
  const location = useLocation();
  const session = useDemoSession();
  if (!session || session.role !== role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export default RequireRole;
