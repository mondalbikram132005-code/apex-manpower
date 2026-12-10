import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { can, portalBase, portalName, type Permission, type Portal } from '../lib/access';

/**
 * Where the current page lives (Admin Console or Staff Workspace) and what
 * the signed-in person may do. Shared pages use `base` to build links.
 */
export function usePortal() {
  const { adminUser } = useAuth();
  const { pathname } = useLocation();
  const portal: Portal = pathname.startsWith('/staff') ? 'staff' : 'admin';
  return {
    portal,
    base: portalBase(portal),
    name: portalName(portal),
    user: adminUser,
    can: (permission: Permission) => can(adminUser, permission),
  };
}
