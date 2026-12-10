import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  ExternalLink,
  FileCheck2,
  Inbox,
  Keyboard,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Search,
  Settings,
  UserCog,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { Monogram } from '../components/layout/Navbar';
import { can, portalBase, portalName, portalOf, ROLE_INFO, type Permission, type Portal } from '../lib/access';
import { BackButton } from '../components/ui/BackButton';
import { IconButton, Kbd, MOD_KEY } from '../components/ui/IconButton';
import { PageSkeleton } from '../components/ui/PageSkeleton';
import { CommandPalette, type PaletteCommand } from '../components/console/CommandPalette';
import { ShortcutsDialog, useConsoleShortcuts } from '../components/console/shortcuts';
import { prefetchPath, prefetchWhenIdle } from '../app/routes/lazyPages';

interface NavItem {
  name: string;
  path: string; // relative to the portal base
  icon: React.ElementType;
  /** "g" + this letter jumps here */
  key: string;
  needs?: Permission;
}

export const NAV: Record<Portal, NavItem[]> = {
  admin: [
    { name: 'Dashboard', path: '', icon: LayoutDashboard, key: 'd' },
    { name: 'Candidates', path: '/employees', icon: Users, key: 'c', needs: 'candidates.view' },
    { name: 'Agreements', path: '/compliance', icon: FileCheck2, key: 'a', needs: 'agreements.publish' },
    { name: 'Requests & Grievances', path: '/requests', icon: Inbox, key: 'r', needs: 'requests.viewAll' },
    { name: 'Staff & Roles', path: '/staff-accounts', icon: UserCog, key: 's', needs: 'staff.manage' },
    { name: 'Audit Log', path: '/audit-logs', icon: ScrollText, key: 'l', needs: 'audit.viewAll' },
    { name: 'Company Settings', path: '/settings', icon: Settings, key: 't', needs: 'settings.manage' },
    { name: 'My Profile', path: '/profile', icon: UserRound, key: 'p' },
  ],
  staff: [
    { name: 'My Work', path: '', icon: ClipboardList, key: 'd' },
    { name: 'Candidates', path: '/employees', icon: Users, key: 'c', needs: 'candidates.view' },
    { name: 'Agreements', path: '/compliance', icon: FileCheck2, key: 'a', needs: 'candidates.view' },
    { name: 'Requests & Grievances', path: '/requests', icon: Inbox, key: 'r', needs: 'candidates.view' },
    { name: 'Activity Log', path: '/audit-logs', icon: ScrollText, key: 'l' },
    { name: 'My Profile', path: '/profile', icon: UserRound, key: 'p' },
  ],
};

/** Shell for both the Admin Console (/admin) and the Staff Workspace (/staff). */
export const ConsoleLayout: React.FC<{ portal: Portal }> = ({ portal }) => {
  const { adminUser, isAuthenticated, isLoading, logout } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const base = portalBase(portal);
  const allowed = !!adminUser && portalOf(adminUser.role) === portal;

  // Route guard: signed out → this portal's login; wrong portal → your own workspace
  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !adminUser) navigate(`${base}/login`, { replace: true });
    else if (portalOf(adminUser.role) !== portal) navigate(portalBase(portalOf(adminUser.role)), { replace: true });
  }, [isLoading, isAuthenticated, adminUser, portal, base, navigate]);

  useEffect(() => setDrawerOpen(false), [location.pathname]);

  const items = useMemo(
    () => (allowed ? NAV[portal].filter((i) => !i.needs || can(adminUser, i.needs)) : []),
    [allowed, portal, adminUser]
  );

  // Download every page this person can open while the browser is idle
  useEffect(() => {
    if (items.length) prefetchWhenIdle([...items.map((i) => base + i.path), `${base}/employees/x`]);
  }, [items, base]);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate(`${base}/login`);
  }, [logout, navigate, base]);

  const commands: PaletteCommand[] = useMemo(
    () => [
      ...items.map((i) => ({
        id: `go-${i.path || 'home'}`,
        label: i.name,
        icon: i.icon,
        to: base + i.path,
        keys: ['G', i.key.toUpperCase()],
        group: 'Go to' as const,
      })),
      { id: 'public', label: 'Open the public website', icon: ExternalLink, run: () => window.open('/', '_blank'), group: 'Actions' as const },
      { id: 'shortcuts', label: 'Show keyboard shortcuts', icon: Keyboard, run: () => setHelpOpen(true), keys: ['?'], group: 'Actions' as const },
      { id: 'signout', label: 'Sign out', icon: LogOut, run: handleLogout, group: 'Actions' as const },
    ],
    [items, base, handleLogout]
  );

  const goTo = useCallback(
    (letter: string) => {
      const item = items.find((i) => i.key === letter || (letter === 'h' && i.path === ''));
      if (!item) return false;
      navigate(base + item.path);
      return true;
    },
    [items, base, navigate]
  );

  useConsoleShortcuts({
    openPalette: useCallback(() => setPaletteOpen(true), []),
    openHelp: useCallback(() => setHelpOpen(true), []),
    goTo,
    blocked: paletteOpen || helpOpen,
  });

  if (isLoading || !allowed || !adminUser) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">Checking your access…</div>;
  }

  // Where am I? (for the breadcrumb and the Back target)
  const rest = location.pathname.slice(base.length).replace(/\/+$/, '');
  const onHome = rest === '';
  const section = items.find((i) => i.path !== '' && (rest === i.path || rest.startsWith(i.path + '/'))) ?? items[0];
  const detailId = /^\/employees\/([^/]+)$/.exec(rest)?.[1];
  const backTarget = detailId ? `${base}/employees` : base;
  const isAdmin = portal === 'admin';
  const modeLabel = settings.businessMode === 'domestic' ? 'India hiring' : 'Overseas recruitment';

  const NavLinks = () => (
    <>
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.path === '' ? onHome : section?.path === item.path;
        return (
          <Link
            key={item.path}
            to={base + item.path}
            onMouseEnter={() => prefetchPath(base + item.path)}
            onFocus={() => prefetchPath(base + item.path)}
            aria-current={active ? 'page' : undefined}
            title={`${item.name} (G then ${item.key.toUpperCase()})`}
            className={`group flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-medium transition-colors ${
              active
                ? isAdmin ? 'bg-white text-slate-900' : 'bg-blue-700 text-white'
                : isAdmin ? 'text-slate-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" aria-hidden />
            <span className="flex-1 truncate">{item.name}</span>
            <span className={`text-[10px] font-mono opacity-0 group-hover:opacity-60 transition-opacity ${active ? 'opacity-60' : ''}`} aria-hidden>
              G {item.key.toUpperCase()}
            </span>
          </Link>
        );
      })}
    </>
  );

  // Admin Console: dark ink sidebar. Staff Workspace: light paper sidebar.
  const sidebar = isAdmin ? 'bg-slate-900 text-white border-slate-800' : 'bg-white text-slate-900 border-slate-200';

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-50 flex flex-col md:flex-row text-slate-900">
      <aside className={`hidden md:flex flex-col w-64 border-r flex-shrink-0 ${sidebar}`}>
        <div className={`px-5 py-5 border-b ${isAdmin ? 'border-slate-800' : 'border-slate-200'}`}>
          <Link to={base} className="flex items-center gap-3">
            <Monogram name={settings.companyName} className="w-9 h-9 rounded-md text-[13px] flex-shrink-0" />
            <div className="min-w-0">
              <span className="block text-sm font-serif font-semibold truncate">{settings.companyName}</span>
              <span className={`block text-[10px] uppercase tracking-[0.14em] ${isAdmin ? 'text-brass-100' : 'text-blue-700'}`}>
                {portalName(portal)}
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label={`${portalName(portal)} menu`}>
          <NavLinks />
        </nav>

        <div className={`p-3 border-t ${isAdmin ? 'border-slate-800' : 'border-slate-200'}`}>
          <Link to="/" target="_blank" className={`flex items-center gap-2 px-3 py-2 rounded-md text-[12px] ${isAdmin ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden /> Public website
          </Link>
        </div>

        <div className={`p-4 border-t ${isAdmin ? 'border-slate-800 bg-black/20' : 'border-slate-200 bg-slate-50'}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="block text-[13px] font-semibold truncate">{adminUser.name}</span>
              <span className={`block text-[11px] truncate ${isAdmin ? 'text-slate-400' : 'text-slate-500'}`}>{ROLE_INFO[adminUser.role].label}</span>
            </div>
            <button type="button" onClick={handleLogout} title="Sign out" aria-label="Sign out" className={`p-2 rounded-md ${isAdmin ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`}>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile header + drawer */}
      <header className={`md:hidden h-14 flex items-center gap-1 px-2 border-b sticky top-0 z-30 ${sidebar}`}>
        {!onHome && <BackButton fallback={backTarget} tone={isAdmin ? 'dark' : 'light'} />}
        <span className="flex-1 px-2 text-sm font-semibold truncate">{onHome ? portalName(portal) : section?.name}</span>
        <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Quick search" className="p-2">
          <Search className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => setDrawerOpen(!drawerOpen)} aria-label="Toggle menu" aria-expanded={drawerOpen} className="p-2">
          {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>
      {drawerOpen && (
        <div className={`md:hidden p-3 space-y-1 border-b ${sidebar}`}>
          <NavLinks />
          <button type="button" onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-[13px] text-rose-500">
            Sign out
          </button>
        </div>
      )}

      <main data-scroll-root className="flex-1 flex flex-col min-w-0 md:overflow-y-auto">
        {/* Top bar: Back · breadcrumb | quick search · shortcuts · mode · role */}
        <div className="bg-white/95 backdrop-blur border-b border-slate-200 h-14 px-4 lg:px-6 hidden md:flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2 min-w-0">
            {!onHome && <BackButton fallback={backTarget} />}
            <nav aria-label="Breadcrumb" className="text-[13px] text-slate-500 truncate">
              <Link to={base} className="hover:text-slate-900">{portalName(portal)}</Link>
              {!onHome && section && (
                <>
                  <span className="mx-1.5 text-slate-300">/</span>
                  {detailId ? (
                    <Link to={`${base}/employees`} className="hover:text-slate-900">{section.name}</Link>
                  ) : (
                    <span className="text-slate-900 font-medium" aria-current="page">{section.name}</span>
                  )}
                </>
              )}
              {detailId && (
                <>
                  <span className="mx-1.5 text-slate-300">/</span>
                  <span className="text-slate-900 font-medium font-mono" aria-current="page">{decodeURIComponent(detailId)}</span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 text-xs flex-shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden lg:inline-flex items-center gap-2 h-8 pl-2.5 pr-1.5 rounded-md border border-slate-300 text-slate-500 hover:text-slate-900 hover:border-slate-400 bg-white"
              aria-label="Quick search"
            >
              <Search className="w-3.5 h-3.5" aria-hidden />
              <span className="text-[12px] w-40 text-left">Search pages &amp; people…</span>
              <span className="flex gap-0.5"><Kbd>{MOD_KEY}</Kbd><Kbd>K</Kbd></span>
            </button>
            <IconButton label="Quick search" icon={Search} shortcut={`${MOD_KEY}+K`} onClick={() => setPaletteOpen(true)} className="lg:hidden" />
            <IconButton label="Keyboard shortcuts" icon={Keyboard} shortcut="?" onClick={() => setHelpOpen(true)} />
            <span className="hidden xl:inline px-2 py-0.5 rounded border border-slate-300 text-slate-600">{modeLabel}</span>
            <span className={`px-2 py-0.5 rounded font-medium ${isAdmin ? 'bg-slate-900 text-white' : 'bg-blue-50 text-blue-800 border border-blue-200'}`}>
              {ROLE_INFO[adminUser.role].label}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {/* Only this area changes between pages; the shell above never unmounts */}
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} base={base} />
      <ShortcutsDialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        goRows={items.map((i) => ({ keys: ['G', i.key.toUpperCase()], label: i.name }))}
      />
    </div>
  );
};

/** Shown when someone opens a page their role does not allow */
export const NoAccess: React.FC<{ what: string }> = ({ what }) => (
  <div className="max-w-lg mx-auto mt-16 text-center">
    <h1 className="text-2xl">You don’t have access to {what}</h1>
    <p className="mt-2 text-sm text-slate-600">Your role doesn’t include this. Ask an administrator if you need it.</p>
  </div>
);
