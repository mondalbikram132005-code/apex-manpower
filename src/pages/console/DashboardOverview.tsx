import React, { useEffect, useState } from 'react';
import { usePortal } from '../../hooks/usePortal';
import { TeamActivity } from '../../components/console/TeamActivity';
import { Breakdowns } from '../../components/console/Breakdowns';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileCheck2,
  ScrollText,
  Settings,
  ArrowRight,
  Eye,
  Search,
  Filter,
  RefreshCw,
} from 'lucide-react';
import { fetchAllEmployees } from '../../services/db';
import type { EmployeeApplication } from '../../types';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const DashboardOverview: React.FC = () => {
  const { base, can } = usePortal();
  const [employees, setEmployees] = useState<EmployeeApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAllEmployees();
      setEmployees(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute metrics
  const total = employees.length;
  const pending = employees.filter((e) => e.status === 'Pending Review').length;
  const approved = employees.filter((e) => e.status === 'Approved').length;
  const rejected = employees.filter((e) => e.status === 'Rejected').length;
  const correction = employees.filter((e) => e.status === 'Correction Requested').length;

  const recentList = employees.slice(0, 7);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] sm:text-3xl leading-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
            Applications, reviews and team activity at a glance.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-2xs transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* METRIC OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Applications */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Total Applications
            </span>
            <span className="text-2xl font-extrabold text-slate-900 mt-1 block font-mono">{total}</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Pending Review */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs flex items-center justify-between relative overflow-hidden">
          {pending > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          )}
          <div>
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
              Pending Review
            </span>
            <span className="text-2xl font-extrabold text-amber-900 mt-1 block font-mono">{pending}</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Approved Employees */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
              Approved
            </span>
            <span className="text-2xl font-extrabold text-emerald-900 mt-1 block font-mono">{approved}</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Correction Requested */}
        <div className="bg-white p-5 rounded-2xl border border-orange-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-orange-700 uppercase tracking-wider block">
              Correction Needed
            </span>
            <span className="text-2xl font-extrabold text-orange-900 mt-1 block font-mono">{correction}</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Rejected Applications */}
        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider block">
              Rejected
            </span>
            <span className="text-2xl font-extrabold text-rose-900 mt-1 block font-mono">{rejected}</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* QUICK WORKFLOW SHORTCUTS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to={`${base}/employees?filter=pending`}
          className="p-5 rounded-2xl bg-blue-900 text-white shadow-md hover:shadow-lg transition group flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-semibold text-blue-300 uppercase tracking-wider block">
              Action Required
            </span>
            <h3 className="text-base font-bold text-white mt-1">Review {pending} Pending Applications</h3>
            <p className="text-xs text-slate-300 mt-1">Review signatures, check bio-passports, approve deployments</p>
          </div>
          <ArrowRight className="w-5 h-5 text-blue-400 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          to={`${base}/compliance`}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition group flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider block">
              Governance
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1">Compliance Version Control</h3>
            <p className="text-xs text-slate-500 mt-1">Draft agreements, publish amendments, check immutable logs</p>
          </div>
          <FileCheck2 className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition" />
        </Link>

        <Link
          to={`${base}/audit-logs`}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition group flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Security
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1">Immutable Audit Trail</h3>
            <p className="text-xs text-slate-500 mt-1">Tamper-proof event logs for regulatory inspections</p>
          </div>
          <ScrollText className="w-5 h-5 text-slate-400 group-hover:text-slate-800 transition" />
        </Link>
      </div>

      {/* Where people come from / what they do */}
      {!loading && <Breakdowns employees={employees} base={base} />}

      {/* Team performance (admins only) */}
      {can('staff.manage') && <TeamActivity />}

      {/* RECENT APPLICATIONS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Employee Applications</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing the latest submissions
            </p>
          </div>
          <Link
            to={`${base}/employees`}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>View All Records &rarr;</span>
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading candidate records...</div>
        ) : recentList.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No employee applications recorded yet. Submissions from the public registration form will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Application ID</th>
                  <th className="px-6 py-3.5">Employee Legal Name</th>
                  <th className="px-6 py-3.5">Position / Sector</th>
                  <th className="px-6 py-3.5">Registration Date</th>
                  <th className="px-6 py-3.5">Agreement</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentList.map((emp) => (
                  <tr key={emp.applicationId} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600">{emp.applicationId}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900">{emp.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{emp.jobTitle}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-[11px]">
                      {new Date(emp.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-[11px] text-slate-600">
                        v{emp.acceptedAgreementVersion || '1.0'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={emp.status} size="sm" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`${base}/employees/${emp.applicationId}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Review</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
