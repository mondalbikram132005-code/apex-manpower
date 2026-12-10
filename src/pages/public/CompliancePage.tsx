import React, { useEffect, useState } from 'react';
import { BackButton } from '../../components/ui/BackButton';
import { ShieldCheck, FileText, Calendar, Building, CheckCircle2, Award, Clock } from 'lucide-react';
import { getActiveComplianceAgreement, getAllComplianceAgreements } from '../../services/db';
import type { ComplianceAgreement } from '../../types';

export const CompliancePage: React.FC = () => {
  const [agreement, setAgreement] = useState<ComplianceAgreement | null>(null);
  const [allVersions, setAllVersions] = useState<ComplianceAgreement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      // Load independently: if version history is denied by Firestore rules,
      // the active agreement (which has a built-in fallback) must still render.
      const [active, all] = await Promise.allSettled([
        getActiveComplianceAgreement(),
        getAllComplianceAgreements(),
      ]);
      if (active.status === 'fulfilled') setAgreement(active.value);
      else console.error(active.reason);
      if (all.status === 'fulfilled') setAllVersions(all.value);
      else console.error(all.reason);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <BackButton fallback="/" label="Home" className="-ml-1.5 -mb-4" />
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>International Regulatory Framework</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Compliance &amp; Employment Regulations
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
            Official version-controlled international employment agreements, overseas worker protections, and electronic signature integrity standards.
          </p>
        </div>

        {loading && (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 space-y-3 animate-pulse" aria-busy="true">
            <div className="h-5 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-5/6 rounded bg-slate-100" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
          </div>
        )}

        {!loading && !agreement && (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-600">
            The compliance agreement could not be loaded right now. Please refresh the page or try again shortly.
          </div>
        )}

        {/* Active Document Card */}
        {agreement && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                  Currently Active Agreement
                </span>
                <h2 className="text-xl sm:text-2xl font-bold mt-1">{agreement.title}</h2>
                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-slate-400" />
                    {agreement.companyName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    Effective: {agreement.effectiveDate}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-full bg-blue-600/30 text-blue-300 font-bold border border-blue-500/40 text-xs">
                  Version {agreement.version}
                </span>
                <span className="px-3 py-1.5 rounded-full bg-emerald-600/30 text-emerald-300 font-bold border border-emerald-500/40 text-xs">
                  Published
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              <div className="prose prose-slate max-w-none text-xs sm:text-sm leading-relaxed whitespace-pre-line text-slate-700 bg-slate-50/50 p-6 rounded-2xl border border-slate-200">
                {agreement.content}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Immutability Guaranteed</span>
                  <p className="text-slate-600 text-[11px]">
                    Once published, agreement clauses cannot be altered. Changes necessitate a discrete new version.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Digital Signature Binding</span>
                  <p className="text-slate-600 text-[11px]">
                    Candidate digital signatures are locked to the exact version snapshot accepted at time of submission.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">English Official Text</span>
                  <p className="text-slate-600 text-[11px]">
                    All legal clauses and contractual obligations are rendered and executed solely in standard English.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Historical Versions List */}
        {allVersions.length > 1 && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>Compliance Version History</span>
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {allVersions.map((v) => (
                <div key={v.agreementId} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900">Version {v.version}: {v.title}</span>
                    <span className="text-slate-400 block text-[11px]">
                      Effective: {v.effectiveDate} &bull; Created: {new Date(v.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      v.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : v.status === 'archived'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
