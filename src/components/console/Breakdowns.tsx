import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { EmployeeApplication } from '../../types';

interface Bar {
  label: string;
  count: number;
  approved: number;
  to: string;
}

/** One horizontal bar list: label, a bar sized to the largest value, count and approval rate */
const BarList: React.FC<{ title: string; note: string; bars: Bar[]; total: number }> = ({ title, note, bars, total }) => {
  const max = Math.max(1, ...bars.map((b) => b.count));
  return (
    <section className="bg-white border border-slate-200 rounded-lg">
      <div className="px-5 py-4 border-b border-slate-200">
        <h2 className="text-lg">{title}</h2>
        <p className="text-[12px] text-slate-500">{note}</p>
      </div>
      <ul className="p-3 space-y-0.5">
        {bars.map((b) => (
          <li key={b.label}>
            <Link to={b.to} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 px-2 py-1.5 rounded-md hover:bg-slate-50 group">
              <span className="text-[13px] text-slate-800 truncate" title={b.label}>{b.label}</span>
              <span className="h-2.5 rounded-sm bg-slate-100 overflow-hidden" aria-hidden>
                <span className="block h-full bg-blue-700 group-hover:bg-blue-800 rounded-sm" style={{ width: `${(b.count / max) * 100}%` }} />
              </span>
              <span className="text-[12px] tabular-nums text-slate-600 text-right w-24">
                <span className="font-semibold text-slate-900">{b.count.toLocaleString('en-IN')}</span>
                <span className="text-slate-400"> · {b.count ? Math.round((b.approved / b.count) * 100) : 0}% ok</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="px-5 pb-4 text-[11px] text-slate-400">
        {total.toLocaleString('en-IN')} records · "ok" = share approved · click a row to open the filtered list
      </p>
    </section>
  );
};

function group(employees: EmployeeApplication[], key: (e: EmployeeApplication) => string | undefined) {
  const m = new Map<string, { count: number; approved: number }>();
  for (const e of employees) {
    const k = key(e);
    if (!k) continue;
    const v = m.get(k) ?? { count: 0, approved: 0 };
    v.count++;
    if (e.status === 'Approved') v.approved++;
    m.set(k, v);
  }
  return [...m.entries()].sort((a, b) => b[1].count - a[1].count);
}

/** Dashboard: where people come from and what they do */
export const Breakdowns: React.FC<{ employees: EmployeeApplication[]; base: string }> = ({ employees, base }) => {
  const byState = useMemo(() => group(employees, (e) => e.india?.presentAddressParts?.state), [employees]);
  const byGroup = useMemo(() => group(employees, (e) => e.india?.occupationCategory), [employees]);
  const byBackground = useMemo(() => group(employees, (e) => e.india?.currentStatus), [employees]);
  const statesCovered = byState.length;
  const link = (param: string, value: string) => `${base}/employees?${param}=${encodeURIComponent(value)}`;

  if (!employees.length) return null;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <BarList
        title={`Where people come from · ${statesCovered} states & UTs`}
        note="Top 12 by number of records (present address)."
        total={employees.length}
        bars={byState.slice(0, 12).map(([label, v]) => ({ label, ...v, to: link('state', label) }))}
      />
      <div className="space-y-6">
        <BarList
          title="What they do · occupation groups"
          note="From tech and healthcare to skilled trades and students."
          total={employees.length}
          bars={byGroup.map(([label, v]) => ({ label, ...v, to: link('group', label) }))}
        />
        <BarList
          title="Background"
          note="What people were doing before applying."
          total={employees.length}
          bars={byBackground.map(([label, v]) => ({ label, ...v, to: link('background', label) }))}
        />
      </div>
    </div>
  );
};
