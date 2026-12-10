import React, { useState, useEffect, useMemo } from 'react';
import { usePortal } from '../../hooks/usePortal';
import {
  ScrollText,
  Search,
  Filter,
  Download,
  RefreshCw,
  ShieldCheck,
  Calendar,
  User,
  Clock,
  ArrowUpDown,
} from 'lucide-react';
import { fetchAuditLogs } from '../../services/db';
import type { AuditLogItem } from '../../types';

export const AuditLogsView: React.FC = () => {
  const { user, can } = usePortal();
  const ownOnly = !can('audit.viewAll');
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('ALL');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAuditLogs(ownOnly ? 500 : 150, user ?? undefined);
      setLogs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (eventTypeFilter !== 'ALL' && log.eventType !== eventTypeFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSummary = log.summary.toLowerCase().includes(q);
        const matchesRecord = log.affectedRecord.toLowerCase().includes(q);
        const matchesActor = log.actor.toLowerCase().includes(q);
        const matchesEvent = log.eventType.toLowerCase().includes(q);
        if (!matchesSummary && !matchesRecord && !matchesActor && !matchesEvent) {
          return false;
        }
      }
      return true;
    });
  }, [logs, eventTypeFilter, searchQuery]);

  const handleExportCSV = () => {
    const headers = ['Log ID', 'Timestamp', 'Event Type', 'Actor', 'Affected Record', 'Summary'];
    const rows = filteredLogs.map((l) => [
      `"${l.logId}"`,
      `"${l.timestamp}"`,
      `"${l.eventType}"`,
      `"${l.actor}"`,
      `"${l.affectedRecord}"`,
      `"${l.summary.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `apex_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] sm:text-3xl leading-tight text-slate-900">
            {ownOnly ? 'My Activity Log' : 'Security & Compliance Audit Trail'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
            {ownOnly
              ? 'Everything you have done in the system. Entries cannot be edited or deleted.'
              : 'Every action by every person: sign-ins, submissions, reviews, edits and setting changes. Entries cannot be edited or deleted.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-2xs transition disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Export Audit CSV</span>
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-xl text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-2xs transition"
            title="Reload logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Security Assurance Banner */}
      <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between text-xs border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600/30 text-blue-400 flex items-center justify-center border border-blue-500/40">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-white block">Append-Only Immutable Collection</span>
            <span className="text-slate-400 text-[11px]">
              Audit log records are append-only: they cannot be edited or deleted.
            </span>
          </div>
        </div>
        <span className="hidden sm:inline-block font-mono text-[11px] text-blue-400 bg-slate-800 px-2.5 py-1 rounded-md">
          {logs.length} Total Events
        </span>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by summary keyword, affected application ID, actor..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="ALL">All Event Types</option>
            <option value="EMPLOYEE_SUBMITTED">EMPLOYEE_SUBMITTED</option>
            <option value="SIGNATURE_SUBMITTED">SIGNATURE_SUBMITTED</option>
            <option value="APPLICATION_APPROVED">APPLICATION_APPROVED</option>
            <option value="APPLICATION_REJECTED">APPLICATION_REJECTED</option>
            <option value="CORRECTION_REQUESTED">CORRECTION_REQUESTED</option>
            <option value="EMPLOYEE_EDITED">EMPLOYEE_EDITED</option>
            <option value="COMPLIANCE_VERSION_PUBLISHED">COMPLIANCE_VERSION_PUBLISHED</option>
            <option value="ADMIN_LOGIN">ADMIN_LOGIN</option>
          </select>
        </div>
      </div>

      {/* AUDIT LOG TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-slate-400">Loading audit records...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-16 text-center text-xs text-slate-500">No audit events match your search.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Timestamp</th>
                  <th className="px-6 py-3.5">Event Type</th>
                  <th className="px-6 py-3.5">Actor</th>
                  <th className="px-6 py-3.5">Affected Record</th>
                  <th className="px-6 py-3.5">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium font-sans">
                {filteredLogs.map((log) => (
                  <tr key={log.logId} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        {log.eventType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-700 whitespace-nowrap">{log.actor}</td>
                    <td className="px-6 py-4 font-mono text-blue-600 font-bold whitespace-nowrap">
                      {log.affectedRecord}
                    </td>
                    <td className="px-6 py-4 text-slate-800 leading-relaxed max-w-md">{log.summary}</td>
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
