import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Inbox, RotateCcw, CheckCircle2 } from 'lucide-react';
import { fetchAllEmployees, fetchDataRequests, fetchGrievances, fetchRecentActivity } from '../../services/db';
import type { ApprovalHistoryItem, DataRequest, EmployeeApplication, Grievance } from '../../types';
import { usePortal } from '../../hooks/usePortal';
import { ROLE_INFO } from '../../lib/access';
import { StatusBadge } from '../../components/ui/StatusBadge';

const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);

/** Staff Workspace home: the signed-in person's own queue and recent work. */
export const StaffHome: React.FC = () => {
  const { base, user, can } = usePortal();
  const [employees, setEmployees] = useState<EmployeeApplication[] | null>(null);
  const [requests, setRequests] = useState<(DataRequest | Grievance)[]>([]);
  const [mine, setMine] = useState<ApprovalHistoryItem[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [emps, dr, gr, act] = await Promise.all([
        fetchAllEmployees(),
        fetchDataRequests(),
        fetchGrievances(),
        fetchRecentActivity(30, user.email),
      ]);
      setEmployees(emps);
      setRequests(
        [...dr, ...gr].filter((r) => r.assignedTo === user.email && r.status !== 'Closed' && r.status !== 'Resolved')
      );
      setMine(act);
    })();
  }, [user]);

  if (!user) return null;
  const pending = (employees ?? [])
    .filter((e) => e.status === 'Pending Review')
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const awaitingCandidate = (employees ?? []).filter((e) => e.status === 'Correction Requested');
  const reviewer = can('applications.decide') || can('applications.correct');
  const count = (t: ApprovalHistoryItem['actionType']) => mine.filter((h) => h.actionType === t).length;
  const firstName = user.name.split(' ')[0];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="eyebrow">{ROLE_INFO[user.role].label}</p>
        <h1 className="mt-2 text-3xl">Good to see you, {firstName}</h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">{ROLE_INFO[user.role].summary}</p>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-300 bg-white">
        {[
          { label: 'Waiting for review', value: pending.length, icon: Clock, note: pending[0] ? `oldest ${daysSince(pending[0].submittedAt)} days` : 'queue clear' },
          { label: 'Waiting on candidate', value: awaitingCandidate.length, icon: RotateCcw, note: 'corrections requested' },
          { label: 'Requests assigned to me', value: requests.length, icon: Inbox, note: 'open or in progress' },
          { label: 'My actions (30 days)', value: mine.length, icon: CheckCircle2, note: `${count('approved')} approved · ${count('correction_requested')} corrections` },
        ].map((s, i) => (
          <div key={s.label} className={`p-5 ${i > 0 ? 'border-l border-slate-200' : ''}`}>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
              <s.icon className="w-3.5 h-3.5" /> {s.label}
            </div>
            <div className="mt-2 font-serif text-3xl text-slate-900">{employees ? s.value : '–'}</div>
            <div className="mt-1 text-[12px] text-slate-500">{s.note}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Review queue */}
        <section className="lg:col-span-3 bg-white border border-slate-200 rounded-lg">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg">{reviewer ? 'Review queue' : 'Latest applications'}</h2>
              <p className="text-[12px] text-slate-500">
                {reviewer ? 'Oldest first, so nobody waits too long.' : 'You have view-only access.'}
              </p>
            </div>
            <Link to={`${base}/employees`} className="text-[13px] font-medium text-blue-700 hover:text-blue-900 inline-flex items-center gap-1">
              All candidates <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {(reviewer ? pending : (employees ?? [])).slice(0, 8).map((e) => (
              <li key={e.applicationId}>
                <Link to={`${base}/employees/${e.applicationId}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-slate-50">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{e.fullName}</div>
                    <div className="text-[12px] text-slate-500 truncate">
                      {e.jobTitle} · <span className="font-mono">{e.applicationId}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {reviewer && (
                      <span className={`text-[12px] ${daysSince(e.submittedAt) > 7 ? 'text-rose-700 font-semibold' : 'text-slate-500'}`}>
                        {daysSince(e.submittedAt)}d waiting
                      </span>
                    )}
                    <StatusBadge status={e.status} />
                  </div>
                </Link>
              </li>
            ))}
            {employees && reviewer && pending.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-slate-500">Nothing waiting for review.</li>
            )}
          </ul>
        </section>

        {/* Assigned requests */}
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-lg">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg">Assigned to me</h2>
            <Link to={`${base}/requests`} className="text-[13px] font-medium text-blue-700 hover:text-blue-900 inline-flex items-center gap-1">
              Open <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {requests.slice(0, 6).map((r) => {
              const isGrievance = 'grievanceId' in r;
              const id = isGrievance ? r.grievanceId : r.requestId;
              const overdue = !isGrievance && (r as DataRequest).dueBy < new Date().toISOString().slice(0, 10);
              return (
                <li key={id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-900">{isGrievance ? (r as Grievance).category : `${(r as DataRequest).type} request`}</span>
                    <span className={`text-[11px] ${overdue ? 'text-rose-700 font-semibold' : 'text-slate-500'}`}>{overdue ? 'Overdue' : r.status}</span>
                  </div>
                  <div className="text-[12px] text-slate-500 font-mono">{id} · {r.applicationId}</div>
                </li>
              );
            })}
            {requests.length === 0 && <li className="px-5 py-8 text-center text-sm text-slate-500">No open requests assigned to you.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
};
