import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, KeyRound, Loader2, ShieldCheck, User, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { portalBase, ROLE_INFO, type Portal } from '../../lib/access';
import type { AdminRole } from '../../types';
import { BackButton } from '../../components/ui/BackButton';

/** Administrator Login (/admin/login) and Staff Login (/staff/login) */
export const PortalLoginPage: React.FC<{ portal: Portal }> = ({ portal }) => {
  const navigate = useNavigate();
  const { loginWithCredentials, isAuthenticated, portal: signedInPortal } = useAuth();
  const { settings } = useSettings();
  const isAdmin = portal === 'admin';

  // Position chosen on the sign-in chooser (?role=…); can be changed here
  const [searchParams, setSearchParams] = useSearchParams();
  const roles = (Object.keys(ROLE_INFO) as AdminRole[]).filter((r) => ROLE_INFO[r].portal === portal);
  const fromUrl = searchParams.get('role') as AdminRole | null;
  const [position, setPosition] = useState<AdminRole | null>(fromUrl && roles.includes(fromUrl) ? fromUrl : null);
  const choosePosition = (r: AdminRole) => {
    setPosition(r);
    setError(null);
    setSearchParams({ role: r }, { replace: true });
  };

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in: go to your own workspace
  useEffect(() => {
    if (isAuthenticated && signedInPortal) navigate(portalBase(signedInPortal), { replace: true });
  }, [isAuthenticated, signedInPortal, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!position) {
      setError('Please select your position first.');
      return;
    }
    if (!username.trim() || !password) {
      setError('Please enter your username and password.');
      return;
    }
    setBusy(true);
    setError(null);
    const result = await loginWithCredentials(username, password, portal, position);
    setBusy(false);
    if (result.success) navigate(portalBase(portal), { replace: true });
    else setError(result.error || 'Sign-in failed.');
  };

  const shell = isAdmin ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900';
  const card = isAdmin ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200';
  const label = isAdmin ? 'text-slate-300' : 'text-slate-700';
  const input = isAdmin
    ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400';
  const Icon = isAdmin ? ShieldCheck : Users;

  return (
    <div className={`min-h-screen flex flex-col justify-center py-12 px-4 ${shell}`}>
      <div className="w-full max-w-md mx-auto">
        <BackButton fallback="/login" label="Sign-in options" tone={isAdmin ? 'dark' : 'light'} className="-ml-1.5" />

        <div className="mt-6">
          <Icon className={`w-7 h-7 ${isAdmin ? 'text-brass-100' : 'text-blue-700'}`} />
          <h1 className={`mt-3 text-3xl ${isAdmin ? 'text-white' : 'text-slate-900'}`}>
            {isAdmin ? 'Administrator Login' : 'Staff Login'}
          </h1>
          <p className={`mt-1.5 text-sm ${isAdmin ? 'text-slate-400' : 'text-slate-600'}`}>
            {isAdmin ? 'Admin Console' : 'Staff Workspace'} · {settings.companyName}
          </p>
        </div>

        <form onSubmit={submit} className={`mt-8 rounded-lg border p-6 space-y-4 ${card}`}>
          {error && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2" role="alert">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-px" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 2: position (pre-selected from the chooser) */}
          <fieldset>
            <legend className={`block text-xs font-semibold mb-1.5 ${label}`}>Your position</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Your position">
              {roles.map((r) => {
                const checked = position === r;
                return (
                  <label
                    key={r}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-[13px] cursor-pointer transition-colors has-[:focus-visible]:ring-2 ${
                      isAdmin ? 'has-[:focus-visible]:ring-brass-500' : 'has-[:focus-visible]:ring-blue-600'
                    } ${
                      checked
                        ? isAdmin ? 'border-brass-500 bg-white/10 text-white font-semibold' : 'border-blue-700 bg-blue-50 text-blue-900 font-semibold'
                        : isAdmin ? 'border-slate-600 text-slate-300 hover:border-slate-400' : 'border-slate-300 text-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <input type="radio" name="position" value={r} checked={checked} onChange={() => choosePosition(r)} className="sr-only" />
                    <span aria-hidden className={`w-2 h-2 rounded-full ${checked ? (isAdmin ? 'bg-brass-500' : 'bg-blue-700') : isAdmin ? 'bg-slate-600' : 'bg-slate-300'}`} />
                    {ROLE_INFO[r].label}
                  </label>
                );
              })}
            </div>
            <p className={`mt-1.5 text-[12px] ${isAdmin ? 'text-slate-400' : 'text-slate-500'}`}>
              {position ? ROLE_INFO[position].summary : 'Select the position your account was created for.'}
            </p>
          </fieldset>

          <div>
            <label htmlFor="username" className={`block text-xs font-semibold mb-1.5 ${label}`}>Username or email</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" className={`w-full pl-9 pr-3 py-2.5 rounded-md border text-sm ${input}`} />
            </div>
          </div>
          <div>
            <label htmlFor="password" className={`block text-xs font-semibold mb-1.5 ${label}`}>Password</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={`w-full pl-9 pr-3 py-2.5 rounded-md border text-sm ${input}`} />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold disabled:opacity-60 ${
              isAdmin ? 'bg-white text-slate-900 hover:bg-slate-100' : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</> : position ? `Sign in as ${ROLE_INFO[position].label}` : 'Sign in'}
          </button>

          <p className={`text-[11px] ${isAdmin ? 'text-slate-400' : 'text-slate-500'}`}>
            {isAdmin ? 'Staff member?' : 'Administrator?'}{' '}
            <Link to={isAdmin ? '/staff/login' : '/admin/login'} className="underline underline-offset-2">
              Use {isAdmin ? 'Staff Login' : 'Administrator Login'}
            </Link>
          </p>
        </form>

        <p className={`mt-5 text-xs ${isAdmin ? 'text-slate-400' : 'text-slate-500'}`}>
          Forgot your password? Ask {isAdmin ? 'the Super Admin' : 'your administrator'} to reset it.
        </p>
      </div>
    </div>
  );
};
