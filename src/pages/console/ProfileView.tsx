import React, { useState } from 'react';
import { changeOwnPassword } from '../../services/db';
import { ROLE_INFO, ROLE_PERMISSIONS, portalName } from '../../lib/access';
import { usePortal } from '../../hooks/usePortal';

const PERMISSION_LABELS: Record<string, string> = {
  'candidates.view': 'View candidates and applications',
  'candidates.export': 'Export the candidate list',
  'applications.decide': 'Approve or reject applications',
  'applications.correct': 'Ask candidates for corrections',
  'applications.edit': 'Edit candidate details',
  'agreements.draft': 'Draft agreement versions',
  'agreements.publish': 'Publish agreement versions',
  'requests.handle': 'Handle data requests and grievances',
  'requests.viewAll': 'See all requests and grievances',
  'audit.viewAll': 'See everyone’s audit log',
  'staff.manage': 'Manage staff accounts',
  'settings.manage': 'Change company settings and business mode',
  'database.manage': 'Download or reset the database',
};

/** My Profile: who I am, what I can do, change my password (both portals) */
export const ProfileView: React.FC = () => {
  const { user, portal } = usePortal();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (next !== confirm) return setMessage({ ok: false, text: 'The new passwords do not match.' });
    setBusy(true);
    try {
      await changeOwnPassword(user.uid, current, next);
      setMessage({ ok: true, text: 'Your password has been changed.' });
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (err: any) {
      setMessage({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl">My Profile</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <dl className="space-y-3 text-sm">
            {[
              ['Name', user.name],
              ['Email', user.email],
              ['Sign-in username', user.email.split('@')[0]],
              ['Role', ROLE_INFO[user.role].label],
              ['Portal', portalName(portal)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-slate-900 font-medium text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-6 text-lg">What I can do</h2>
          <ul className="mt-2 space-y-1 text-[13px] text-slate-700 list-disc pl-5">
            {ROLE_PERMISSIONS[user.role].map((p) => <li key={p}>{PERMISSION_LABELS[p]}</li>)}
          </ul>
        </section>

        <form onSubmit={submit} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="text-lg">Change password</h2>
          {message && (
            <div className={`p-3 rounded-md text-sm border ${message.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`} role="status">
              {message.text}
            </div>
          )}
          {([
            ['Current password', current, setCurrent, 'current-password'],
            ['New password (min. 6 characters)', next, setNext, 'new-password'],
            ['Confirm new password', confirm, setConfirm, 'new-password'],
          ] as const).map(([label, value, set, ac], i) => (
            <div key={label}>
              <label htmlFor={`pw-${i}`} className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
              <input id={`pw-${i}`} type="password" required minLength={i > 0 ? 6 : undefined} autoComplete={ac} value={value}
                onChange={(e) => set(e.target.value)} className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm" />
            </div>
          ))}
          <button type="submit" disabled={busy} className="px-4 py-2.5 rounded-md bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-60">
            {busy ? 'Saving…' : 'Change password'}
          </button>
        </form>
      </div>
    </div>
  );
};
