import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  assignRequest,
  fetchAdminUsers,
  fetchAllEmployees,
  fetchDataRequests,
  fetchGrievances,
  updateRequestStatus,
  type RequestKind,
} from '../../services/db';
import type { AdminUser, DataRequest, Grievance } from '../../types';
import { can as canRole } from '../../lib/access';
import { usePortal } from '../../hooks/usePortal';
import { NoAccess } from '../../layouts/ConsoleLayout';

type Row = {
  kind: RequestKind;
  id: string;
  applicationId: string;
  what: string;
  detail: string;
  status: string;
  raisedAt: string;
  dueBy?: string;
  assignedTo?: string;
  open: boolean;
};

const today = () => new Date().toISOString().slice(0, 10);
const fmt = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

/** Data-rights requests (DPDP Act) and grievances, in both portals */
export const RequestsView: React.FC = () => {
  const { base, user, can, portal } = usePortal();
  const [tab, setTab] = useState<RequestKind>('dataRequest');
  const [filter, setFilter] = useState<'mine' | 'unassigned' | 'open' | 'all'>(portal === 'staff' ? 'mine' : 'open');
  const [dataRequests, setDataRequests] = useState<DataRequest[]>([]);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [handlers, setHandlers] = useState<AdminUser[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = async () => {
    const [dr, gr, emps, staff] = await Promise.all([fetchDataRequests(), fetchGrievances(), fetchAllEmployees(), fetchAdminUsers()]);
    setDataRequests(dr);
    setGrievances(gr);
    setNames(Object.fromEntries(emps.map((e) => [e.applicationId, e.fullName])));
    setHandlers(staff.filter((s) => s.status === 'active' && canRole(s, 'requests.handle')));
  };
  useEffect(() => {
    load();
  }, []);

  const rows: Row[] = useMemo(
    () =>
      tab === 'dataRequest'
        ? dataRequests.map((r) => ({
            kind: 'dataRequest' as const, id: r.requestId, applicationId: r.applicationId, what: `${r.type} request`, detail: r.details,
            status: r.status, raisedAt: r.raisedAt, dueBy: r.dueBy, assignedTo: r.assignedTo, open: r.status !== 'Closed',
          }))
        : grievances.map((g) => ({
            kind: 'grievance' as const, id: g.grievanceId, applicationId: g.applicationId, what: g.category,
            detail: `${g.description} (via ${g.channel})${g.resolution ? ` Resolution: ${g.resolution}` : ''}`,
            status: g.status, raisedAt: g.raisedAt, assignedTo: g.assignedTo, open: g.status !== 'Resolved',
          })),
    [tab, dataRequests, grievances]
  );

  if (!user || !can('candidates.view')) return <NoAccess what="requests" />;
  const handles = can('requests.handle');
  const assigns = can('staff.manage');

  const shown = rows.filter((r) =>
    filter === 'mine' ? r.assignedTo === user.email && r.open
    : filter === 'unassigned' ? !r.assignedTo && r.open
    : filter === 'open' ? r.open
    : true
  );
  const overdue = rows.filter((r) => r.open && r.dueBy && r.dueBy < today()).length;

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

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl">Requests &amp; Grievances</h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Data-rights requests under the DPDP Act (access, correction, erasure, nomination) and complaints from
          candidates. {handles ? 'Take an item, work on it, then close it with a short note.' : 'You have view-only access.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="inline-flex rounded-md border border-slate-300 overflow-hidden text-sm" role="tablist">
          {([['dataRequest', `Data requests (${dataRequests.length})`], ['grievance', `Grievances (${grievances.length})`]] as const).map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`px-4 py-2 ${tab === k ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {overdue > 0 && <span className="text-[13px] text-rose-700 font-semibold">{overdue} overdue</span>}
          <label className="sr-only" htmlFor="req-filter">Show</label>
          <select id="req-filter" value={filter} onChange={(e) => setFilter(e.target.value as any)} className="px-3 py-2 rounded-md border border-slate-300 bg-white text-sm">
            {handles && <option value="mine">Assigned to me</option>}
            <option value="unassigned">Unassigned</option>
            <option value="open">All open</option>
            <option value="all">Everything</option>
          </select>
        </div>
      </div>

      {message && (
        <div className={`p-3 rounded-md text-sm border ${message.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`} role="status">
          {message.text}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {shown.length === 0 && <p className="px-5 py-10 text-center text-sm text-slate-500">Nothing to show here.</p>}
        {shown.map((r) => {
          const late = r.open && r.dueBy && r.dueBy < today();
          const mine = r.assignedTo === user.email;
          return (
            <div key={r.id} className="px-5 py-4 grid md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-6">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900">{r.what}</span>
                  <span className={`text-[11px] px-1.5 py-0.5 rounded border ${r.open ? 'border-amber-300 text-amber-800 bg-amber-50' : 'border-slate-200 text-slate-500'}`}>{r.status}</span>
                  {late && <span className="text-[11px] text-rose-700 font-semibold">Overdue</span>}
                </div>
                <p className="mt-1 text-[13px] text-slate-600">{r.detail}</p>
                <p className="mt-1 text-[12px] text-slate-500">
                  <span className="font-mono">{r.id}</span> ·{' '}
                  <Link to={`${base}/employees/${r.applicationId}`} className="text-blue-700 hover:underline">{names[r.applicationId] ?? r.applicationId}</Link>
                  {' '}· raised {fmt(r.raisedAt)}{r.dueBy ? ` · due ${fmt(r.dueBy)}` : ''}
                </p>
              </div>
              <div className="md:col-span-3 text-[13px]">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 block">Assigned to</span>
                {assigns && r.open ? (
                  <select
                    aria-label={`Assign ${r.id}`}
                    value={r.assignedTo ?? ''}
                    onChange={(e) => e.target.value && run(() => assignRequest(r.kind, r.id, e.target.value, user.email), `${r.id} assigned.`)}
                    className="mt-1 w-full px-2 py-1.5 rounded-md border border-slate-300 bg-white text-[13px]"
                  >
                    <option value="">Unassigned</option>
                    {handlers.map((h) => <option key={h.uid} value={h.email}>{h.name}</option>)}
                  </select>
                ) : (
                  <span className="text-slate-800">{r.assignedTo ? (mine ? 'Me' : r.assignedTo) : 'Unassigned'}</span>
                )}
              </div>
              <div className="md:col-span-3 flex md:justify-end gap-2 flex-wrap">
                {handles && r.open && !r.assignedTo && (
                  <button type="button" onClick={() => run(() => assignRequest(r.kind, r.id, user.email, user.email), `${r.id} is now yours.`)}
                    className="px-3 py-1.5 rounded-md border border-slate-300 text-[13px] hover:bg-slate-50">
                    Take it
                  </button>
                )}
                {handles && r.open && (mine || assigns) && (
                  <>
                    {r.status !== 'In progress' && r.status !== 'Acknowledged' && (
                      <button type="button" onClick={() => run(() => updateRequestStatus(r.kind, r.id, false, '', user.email), `${r.id} marked in progress.`)}
                        className="px-3 py-1.5 rounded-md border border-slate-300 text-[13px] hover:bg-slate-50">
                        Start
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const note = window.prompt('Close with a short note (what was done):');
                        if (note !== null) run(() => updateRequestStatus(r.kind, r.id, true, note.trim(), user.email), `${r.id} closed.`);
                      }}
                      className="px-3 py-1.5 rounded-md bg-blue-700 text-white text-[13px] hover:bg-blue-800"
                    >
                      Close
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
