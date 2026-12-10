/**
 * Every page is loaded on demand (its own small file), so the site opens fast.
 * `prefetchPath` downloads a page's code ahead of time — on link hover/focus
 * and when the browser is idle — so clicking feels instant.
 */
import { lazy, type ComponentType } from 'react';

type Loader = () => Promise<Record<string, ComponentType<any>>>;

const loaders = {
  landing: () => import('../../pages/public/LandingPage'),
  register: () => import('../../pages/public/RegisterPage'),
  confirmation: () => import('../../pages/public/ConfirmationPage'),
  status: () => import('../../pages/public/StatusLookupPage'),
  compliancePublic: () => import('../../pages/public/CompliancePage'),
  loginChooser: () => import('../../pages/auth/LoginChooser'),
  portalLogin: () => import('../../pages/auth/PortalLoginPage'),
  dashboard: () => import('../../pages/console/DashboardOverview'),
  staffHome: () => import('../../pages/console/StaffHome'),
  employees: () => import('../../pages/console/EmployeeManagement'),
  employeeDetail: () => import('../../pages/console/ApplicationDetailView'),
  agreements: () => import('../../pages/console/ComplianceManagement'),
  requests: () => import('../../pages/console/RequestsView'),
  staffAccounts: () => import('../../pages/console/StaffAccountsView'),
  auditLogs: () => import('../../pages/console/AuditLogsView'),
  settings: () => import('../../pages/console/AdminSettingsView'),
  profile: () => import('../../pages/console/ProfileView'),
} satisfies Record<string, Loader>;

type PageKey = keyof typeof loaders;

/** Lazy component for a named export, e.g. page('employees', 'EmployeeManagement') */
export function page<K extends PageKey>(key: K, exportName: string) {
  return lazy(async () => {
    const mod = (await loaders[key]()) as Record<string, ComponentType<any>>;
    return { default: mod[exportName] };
  });
}

/** Which page a URL path belongs to (for prefetching) */
function keyForPath(path: string): PageKey | null {
  const p = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (p === '/') return 'landing';
  if (p === '/register') return 'register';
  if (p === '/confirmation') return 'confirmation';
  if (p === '/status') return 'status';
  if (p === '/compliance') return 'compliancePublic';
  if (p === '/login') return 'loginChooser';
  if (/^\/(admin|staff)\/login$/.test(p)) return 'portalLogin';
  if (p === '/admin') return 'dashboard';
  if (p === '/staff') return 'staffHome';
  const rest = p.replace(/^\/(admin|staff)/, '');
  if (/^\/employees\/[^/]+$/.test(rest)) return 'employeeDetail';
  const map: Record<string, PageKey> = {
    '/employees': 'employees',
    '/compliance': 'agreements',
    '/requests': 'requests',
    '/staff-accounts': 'staffAccounts',
    '/audit-logs': 'auditLogs',
    '/settings': 'settings',
    '/profile': 'profile',
  };
  return map[rest] ?? null;
}

const started = new Set<PageKey>();

/** Start downloading a page's code (safe to call many times) */
export function prefetchPath(path: string) {
  const key = keyForPath(path);
  if (!key || started.has(key)) return;
  started.add(key);
  loaders[key]().catch(() => started.delete(key));
}

/** Prefetch a list of paths when the browser is idle */
export function prefetchWhenIdle(paths: string[]) {
  const run = () => paths.forEach(prefetchPath);
  const ric = (window as any).requestIdleCallback as ((cb: () => void, o?: { timeout: number }) => number) | undefined;
  if (ric) ric(run, { timeout: 3000 });
  else window.setTimeout(run, 1500);
}
