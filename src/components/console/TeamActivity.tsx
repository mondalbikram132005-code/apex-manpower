import React, { useEffect, useState } from 'react';
import { fetchAdminUsers, fetchDataRequests, fetchGrievances, fetchRecentActivity } from '../../services/db';
import type { AdminUser, ApprovalHistoryItem } from '../../types';
import { ROLE_INFO } from '../../lib/access';

/** Admin dashboard: what each staff member did in the last 30 days, plus overdue work */
export const TeamActivity: React.FC = () => {
  const [activity, setActivity] = useState<ApprovalHistoryItem[]>([]);
  const [people, setPeople] = useState<AdminUser[]>([]);
  const [overdue, setOverdue] = useState({ requests: 0, grievances: 0 });

  useEffect(() => {
    (async () => {
      const [act, staff, dr, gr] = await Promise.all([fetchRecentActivity(30), fetchAdminUsers(), fetchDataRequests(), fetchGrievances()]);
      setActivity(act);
      setPeople(staff);
      const today = new Date().toISOString().slice(0, 10);
      const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
      setOverdue({
        requests: dr.filter((r) => r.status !== 'Closed' && r.dueBy < today).length,
        grievances: gr.filter((g) => g.status !== 'Resolved' && g.raisedAt < weekAgo).length,
      });
    })();
  }, []);

  const rows = people
    .filter((p) => p.status === 'active')
    .map((p) => {
      const mine = activity.filter((a) => a.adminEmail === p.email);
      const n = (t: ApprovalHistoryItem['actionType']) => mine.filter((a) => a.actionType === t).length;
      return { p, total: mine.length, approved: n('approved'), rejected: n('rejected'), corrections: n('correction_requested'), edits: n('edited') };
    })
    .sort((a, b) => b.total - a.total);

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg">Team performance · last 30 days</h2>
          <p className="text-[12px] text-slate-500">Review actions by each person.</p>
        </div>
        <div className="flex gap-4 text-[13px]">
          <span className={overdue.requests ? 'text-rose-700 font-semibold' : 'text-slate-500'}>{overdue.requests} data requests overdue</span>
          <span className={overdue.grievances ? 'text-rose-700 font-semibold' : 'text-slate-500'}>{overdue.grievances} grievances open &gt; 7 days</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-2.5 text-left font-medium">Person</th>
              <th className="px-4 py-2.5 text-right font-medium">Approved</th>
              <th className="px-4 py-2.5 text-right font-medium">Rejected</th>
              <th className="px-4 py-2.5 text-right font-medium">Corrections</th>
              <th className="px-4 py-2.5 text-right font-medium">Edits</th>
              <th className="px-5 py-2.5 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(({ p, total, approved, rejected, corrections, edits }) => (
              <tr key={p.uid}>
                <td className="px-5 py-2.5">
                  <div className="font-medium text-slate-900">{p.name}</div>
                  <div className="text-[12px] text-slate-500">{ROLE_INFO[p.role].label}</div>
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums">{approved}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{rejected}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{corrections}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{edits}</td>
                <td className="px-5 py-2.5 text-right tabular-nums font-semibold">{total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
