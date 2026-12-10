import React, { useState, useEffect, useMemo } from 'react';
import { usePortal } from '../../hooks/usePortal';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Download,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  FileCheck2,
  Calendar,
} from 'lucide-react';
import { fetchAllEmployees } from '../../services/db';
import type { EmployeeApplication, ApplicationStatus } from '../../types';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const EmployeeManagement: React.FC = () => {
  const { base, can } = usePortal();
  // Filters, search, sort and page live in the address (?state=…&page=3), so Back,
  // reload and shared links all return to exactly the same view.
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter');
  const param = (k: string, fallback: string) => searchParams.get(k) ?? fallback;

  const [employees, setEmployees] = useState<EmployeeApplication[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState(param('q', ''));
  const [statusFilter, setStatusFilter] = useState<string>(
    initialFilter === 'pending' ? 'Pending Review' : param('status', 'ALL')
  );
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') ?? 'ALL');
  const [groupFilter, setGroupFilter] = useState(searchParams.get('group') ?? 'ALL');
  const [currentFilter, setCurrentFilter] = useState(searchParams.get('background') ?? 'ALL');
  const [sortField, setSortField] = useState<'submittedAt' | 'fullName' | 'applicationId'>(
    (['submittedAt', 'fullName', 'applicationId'].includes(param('sort', '')) ? param('sort', '') : 'submittedAt') as 'submittedAt'
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(param('order', 'desc') === 'asc' ? 'asc' : 'desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(Math.max(1, parseInt(param('page', '1'), 10) || 1));

  // Mirror the view into the address without adding history entries
  useEffect(() => {
    const next = new URLSearchParams();
    if (searchQuery.trim()) next.set('q', searchQuery.trim());
    if (statusFilter !== 'ALL') next.set('status', statusFilter);
    if (stateFilter !== 'ALL') next.set('state', stateFilter);
    if (groupFilter !== 'ALL') next.set('group', groupFilter);
    if (currentFilter !== 'ALL') next.set('background', currentFilter);
    if (sortField !== 'submittedAt') next.set('sort', sortField);
    if (sortOrder !== 'desc') next.set('order', sortOrder);
    if (currentPage > 1) next.set('page', String(currentPage));
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, statusFilter, stateFilter, groupFilter, currentFilter, sortField, sortOrder, currentPage]);
  const pageSize = 10;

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

  // Filtered & Sorted Records
  const filteredEmployees = useMemo(() => {
    return employees
      .filter((emp) => {
        if (statusFilter !== 'ALL' && emp.status !== statusFilter) return false;
        if (stateFilter !== 'ALL' && emp.india?.presentAddressParts?.state !== stateFilter) return false;
        if (groupFilter !== 'ALL' && emp.india?.occupationCategory !== groupFilter) return false;
        if (currentFilter !== 'ALL' && emp.india?.currentStatus !== currentFilter) return false;
        // Search: name, reference, phone, job, passport/PAN, city, district, PIN, work location
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const a = emp.india?.presentAddressParts;
          const haystack = [
            emp.fullName, emp.applicationId, emp.mobileNumber, emp.jobTitle, emp.idOrPassportNumber, emp.email,
            emp.india?.pan, a?.city, a?.district, a?.pinCode, emp.india?.joining?.workLocation.city, emp.india?.destinationCountry,
          ];
          if (!haystack.some((v) => v && v.toLowerCase().includes(q))) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let valA = a[sortField] || '';
        let valB = b[sortField] || '';
        if (sortOrder === 'asc') {
          return valA.localeCompare(valB);
        }
        return valB.localeCompare(valA);
      });
  }, [employees, statusFilter, stateFilter, groupFilter, currentFilter, searchQuery, sortField, sortOrder]);

  // Options for the filters, from the records actually present
  const stateOptions = useMemo(() => {
    const counts = new Map<string, number>();
    employees.forEach((e) => {
      const st = e.india?.presentAddressParts?.state;
      if (st) counts.set(st, (counts.get(st) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [employees]);
  const groupOptions = useMemo(() => {
    const counts = new Map<string, number>();
    employees.forEach((e) => {
      const g = e.india?.occupationCategory;
      if (g) counts.set(g, (counts.get(g) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [employees]);
  const filtersActive = statusFilter !== 'ALL' || stateFilter !== 'ALL' || groupFilter !== 'ALL' || currentFilter !== 'ALL' || !!searchQuery.trim();
  const clearFilters = () => {
    setStatusFilter('ALL');
    setStateFilter('ALL');
    setGroupFilter('ALL');
    setCurrentFilter('ALL');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(filteredEmployees.length / pageSize) || 1;
  // Keep the page number valid if the list got shorter (e.g. after a filter change elsewhere)
  useEffect(() => {
    if (!loading && currentPage > totalPages) setCurrentPage(totalPages);
  }, [loading, currentPage, totalPages]);
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEmployees.slice(start, start + pageSize);
  }, [filteredEmployees, currentPage, pageSize]);

  const toggleSort = (field: 'submittedAt' | 'fullName' | 'applicationId') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Export to CSV (values are quoted and escaped; written as a file, not a URL)
  const handleExportCSV = () => {
    const headers = [
      'Reference', 'Full Name', 'Date of Birth', 'Gender', 'Passport / PAN', 'Mobile', 'Email',
      'Position', 'Occupation Group', 'Current Status', 'City', 'District', 'State / UT', 'PIN',
      'Destination / Work Location', 'Status', 'Agreement Version', 'Submitted At',
    ];
    const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredEmployees.map((e) => {
      const a = e.india?.presentAddressParts;
      const where = e.india?.joining ? `${e.india.joining.workLocation.city}, ${e.india.joining.workLocation.state}` : e.india?.destinationCountry;
      return [
        e.applicationId, e.fullName, e.dob, e.gender, e.idOrPassportNumber, e.mobileNumber, e.email,
        e.jobTitle, e.india?.occupationCategory, e.india?.currentStatus, a?.city, a?.district, a?.state, a?.pinCode,
        where, e.status, `v${e.acceptedAgreementVersion || '1.0'}`, e.submittedAt,
      ].map(cell).join(',');
    });
    // Leading BOM so Excel opens the file as UTF-8 (₹, names with accents)
    const blob = new Blob(['\uFEFF' + [headers.map(cell).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `candidates_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] sm:text-3xl leading-tight text-slate-900">
            Candidates
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
            Search, filter and open any application. Filters stay when you come back.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {can('candidates.export') && (
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredEmployees.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-2xs transition disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Export CSV</span>
          </button>
          )}

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-xl text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-2xs transition"
            title="Reload records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:flex-wrap items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full lg:basis-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search name, reference, phone, passport / PAN, city, district or PIN…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="ALL">All Statuses ({employees.length})</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Approved">Approved</option>
            <option value="Correction Requested">Correction Requested</option>
            <option value="Rejected">Rejected</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        {/* State / UT */}
        <select
          aria-label="Filter by state or union territory"
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 font-medium"
        >
          <option value="ALL">All states &amp; UTs ({stateOptions.length})</option>
          {stateOptions.map(([st, n]) => (
            <option key={st} value={st}>{st} ({n})</option>
          ))}
        </select>

        {/* Occupation group */}
        <select
          aria-label="Filter by occupation group"
          value={groupFilter}
          onChange={(e) => {
            setGroupFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 font-medium"
        >
          <option value="ALL">All occupations</option>
          {groupOptions.map(([g, n]) => (
            <option key={g} value={g}>{g} ({n})</option>
          ))}
        </select>

        {/* Current status */}
        <select
          aria-label="Filter by current status"
          value={currentFilter}
          onChange={(e) => {
            setCurrentFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 font-medium"
        >
          <option value="ALL">Any background</option>
          {['Student', 'Fresher', 'Employed', 'Self-employed', 'Between jobs'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Result count + clear */}
      <div className="flex items-center justify-between text-xs text-slate-600 -mt-3 px-1" aria-live="polite">
        <span>
          <span className="font-semibold text-slate-900">{filteredEmployees.length.toLocaleString('en-IN')}</span> of{' '}
          {employees.length.toLocaleString('en-IN')} records match
        </span>
        {filtersActive && (
          <button type="button" onClick={clearFilters} className="font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2">
            Clear filters
          </button>
        )}
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-slate-400">Loading records...</div>
        ) : paginatedList.length === 0 ? (
          <div className="p-16 text-center text-xs text-slate-500">
            No employee records matching your query or filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th
                    className="px-6 py-3.5 cursor-pointer hover:text-slate-800"
                    onClick={() => toggleSort('applicationId')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Application ID</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    className="px-6 py-3.5 cursor-pointer hover:text-slate-800"
                    onClick={() => toggleSort('fullName')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Candidate Legal Name</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="px-6 py-3.5">Position / Sector</th>
                  <th className="px-6 py-3.5">Mobile Contact</th>
                  <th
                    className="px-6 py-3.5 cursor-pointer hover:text-slate-800"
                    onClick={() => toggleSort('submittedAt')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Submitted Date</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="px-6 py-3.5">Agreement</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {paginatedList.map((emp) => (
                  <tr key={emp.applicationId} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600">{emp.applicationId}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900">{emp.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">
                      <span>{emp.jobTitle}</span>
                      <span className="block text-[10px] text-slate-400">{emp.department}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-mono text-[11px]">{emp.mobileNumber}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-[11px]">
                      {new Date(emp.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-[11px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                        v{emp.acceptedAgreementVersion || '1.0'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={emp.status} size="sm" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`${base}/employees/${emp.applicationId}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 shadow-2xs transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION FOOTER */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-800">{paginatedList.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{filteredEmployees.length}</span> records
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              aria-label="Previous page"
              title="Previous page"
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium text-slate-700 px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              aria-label="Next page"
              title="Next page"
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
