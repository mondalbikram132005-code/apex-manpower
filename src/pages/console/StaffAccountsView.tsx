import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, X } from 'lucide-react';
import { fetchAdminUsers, resetAdminPassword, saveAdminUser, setAdminStatus } from '../../services/db';
import type { AdminRole, AdminUser } from '../../types';
import { assignableRoles, ROLE_INFO, ROLE_PERMISSIONS } from '../../lib/access';
import { usePortal } from '../../hooks/usePortal';
import { NoAccess } from '../../layouts/ConsoleLayout';

const fmt = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never';

/** Admin Console → Staff & Roles */
export const StaffAccountsView: React.FC = () => {
  const { user, can } = usePortal();
  const [accounts, setAccounts] = useState<AdminUser[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'compliance_officer' as AdminRole, password: '' });

  const load = () => fetchAdminUsers().then(setAccounts);
  useEffect(() => {
    load();
  }, []);

  if (!user || !can('staff.manage')) return <NoAccess what="staff accounts" />;
  const roles = assignableRoles(user.role);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setMessage(null);
    try {
      await fn();
      setMessage({ ok: true, text: ok });
      await load();
    } catch (e: any) {
      setMessage({ ok: false, text: e.message });
    }
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await saveAdminUser(
        { uid: `stf-${Date.now().toString(36)}`, email: form.email, name: form.name.trim(), role: form.role, status: 'active', createdAt: new Date().toISOString() },
        user.email,
        form.password
      );
      setAdding(false);
      setForm({ name: '', email: '', role: 'compliance_officer', password: '' });
    }, `Account created for ${form.email}.`);
  };

  const group = (portal: 'admin' | 'staff') =>
    accounts.filter((a) => ROLE_INFO[a.role].portal === portal).sort((a, b) => a.name.localeCompare(b.name));

  const Table: React.FC<{ title: string; note: string; list: AdminUser[] }> = ({ title, note, list }) => (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h2 className="text-lg">{title}</h2>
        <p className="text-[12px] text-slate-500">{note}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 text-left">
            <tr>
              <th className="px-5 py-2.5 font-medium">Name</th>
              <th className="px-5 py-2.5 font-medium">Role</th>
              <th className="px-5 py-2.5 font-medium">Status</th>
              <th className="px-5 py-2.5 font-medium">Last sign-in</th>
              <th className="px-5 py-2.5 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((a) => {
              const editable = roles.includes(a.role) && a.uid !== user.uid;
              return (
                <tr key={a.uid}>
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-900">{a.name}{a.uid === user.uid && <span className="text-slate-400 font-normal"> (you)</span>}</div>
                    <div className="text-[12px] text-slate-500">{a.email}</div>
                  </td>
                  <td className="px-5 py-3">
                    {editable ? (
                      <select
                        aria-label={`Role for ${a.name}`}
                        value={a.role}
                        onChange={(e) =>
                          run(() => saveAdminUser({ ...a, role: e.target.value as AdminRole }, user.email), `${a.name} is now ${ROLE_INFO[e.target.value as AdminRole].label}.`)
                        }
                        className="px-2 py-1.5 rounded-md border border-slate-300 bg-white text-[13px]"
                      >
                        {roles.map((r) => <option key={r} value={r}>{ROLE_INFO[r].label}</option>)}
                      </select>
                    ) : (
                      <span className="text-[13px]">{ROLE_INFO[a.role].label}</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-[12px] font-medium ${a.status === 'active' ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {a.status === 'active' ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[13px] text-slate-600">{fmt(a.lastLoginAt)}</td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    {editable && (
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const pw = window.prompt(`New password for ${a.name} (at least 6 characters):`);
                            if (pw) run(() => resetAdminPassword(a.uid, pw, user.email), `Password reset for ${a.name}.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 text-[12px] hover:bg-slate-50"
                        >
                          <KeyRound className="w-3.5 h-3.5" /> Reset password
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            run(
                              () => setAdminStatus(a.uid, a.status === 'active' ? 'suspended' : 'active', user.email),
                              `${a.name} ${a.status === 'active' ? 'suspended' : 're-activated'}.`
                            )
                          }
                          className={`px-2.5 py-1.5 rounded-md border text-[12px] ${a.status === 'active' ? 'border-rose-300 text-rose-700 hover:bg-rose-50' : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'}`}
                        >
                          {a.status === 'active' ? 'Suspend' : 'Re-activate'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Staff &amp; Roles</h1>
          <p className="mt-1 text-sm text-slate-600">Who can sign in, through which portal, and what they can do.</p>
        </div>
        <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800">
          <Plus className="w-4 h-4" /> Add account
        </button>
      </div>

      {message && (
        <div className={`p-3 rounded-md text-sm border ${message.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`} role="status">
          {message.text}
        </div>
      )}

      <Table title="Administrator Login · Admin Console" note="Super Admins and Operations Admins." list={group('admin')} />
      <Table title="Staff Login · Staff Workspace" note="Compliance officers, recruitment executives and auditors." list={group('staff')} />

      {/* What each role can do */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-lg">What each role can do</h2>
        </div>
        <table className="w-full text-[13px]">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-2.5 text-left font-medium">Permission</th>
              {Object.values(ROLE_INFO).map((r) => <th key={r.label} className="px-3 py-2.5 font-medium">{r.label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {([
              ['candidates.export', 'Export candidate list'],
              ['applications.decide', 'Approve / reject'],
              ['applications.correct', 'Request corrections'],
              ['applications.edit', 'Edit candidate details'],
              ['agreements.draft', 'Draft agreements'],
              ['agreements.publish', 'Publish agreements'],
              ['requests.handle', 'Handle data requests & grievances'],
              ['audit.viewAll', 'See everyone’s audit log'],
              ['staff.manage', 'Manage staff accounts'],
              ['settings.manage', 'Company settings & business mode'],
              ['database.manage', 'Download / reset database'],
            ] as const).map(([perm, label]) => (
              <tr key={perm}>
                <td className="px-5 py-2.5 text-slate-700">{label}</td>
                {(Object.keys(ROLE_INFO) as AdminRole[]).map((r) => (
                  <td key={r} className="px-3 py-2.5 text-center">
                    {ROLE_PERMISSIONS[r].includes(perm) ? <span className="text-emerald-700" aria-label="Yes">✓</span> : <span className="text-slate-300" aria-label="No">–</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {adding && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={add} className="bg-white rounded-lg w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">Add account</h2>
              <button type="button" onClick={() => setAdding(false)} aria-label="Close" className="p-1 text-slate-500 hover:text-slate-900"><X className="w-5 h-5" /></button>
            </div>
            {[
              ['Full name', 'name', 'text'],
              ['Work email', 'email', 'email'],
              ['Initial password (min. 6 characters)', 'password', 'password'],
            ].map(([label, key, type]) => (
              <div key={key}>
                <label htmlFor={`new-${key}`} className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                <input
                  id={`new-${key}`}
                  type={type}
                  required
                  minLength={key === 'password' ? 6 : undefined}
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
                />
              </div>
            ))}
            <div>
              <label htmlFor="new-role" className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
              <select id="new-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })} className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white">
                {roles.map((r) => (
                  <option key={r} value={r}>{ROLE_INFO[r].label} ({ROLE_INFO[r].portal === 'admin' ? 'Administrator Login' : 'Staff Login'})</option>
                ))}
              </select>
              <p className="mt-1 text-[12px] text-slate-500">{ROLE_INFO[form.role].summary}</p>
            </div>
            <p className="text-[12px] text-slate-500">They sign in with the part of the email before “@” and this password.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAdding(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-md bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800">Create account</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
