import React, { useState, useEffect } from 'react';
import { usePortal } from '../../hooks/usePortal';
import {
  FileCheck2,
  Plus,
  Eye,
  CheckCircle2,
  Archive,
  Edit3,
  Calendar,
  Building,
  AlertCircle,
  Loader2,
  Clock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  getAllComplianceAgreements,
  createDraftAgreement,
  updateDraftAgreement,
  publishAgreementVersion,
  fetchAllEmployees,
} from '../../services/db';
import type { ComplianceAgreement, EmployeeApplication } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export const ComplianceManagement: React.FC = () => {
  const { adminUser } = useAuth();
  const { can } = usePortal();
  const { settings } = useSettings();

  const [agreements, setAgreements] = useState<ComplianceAgreement[]>([]);
  const [employees, setEmployees] = useState<EmployeeApplication[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals & form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<ComplianceAgreement | null>(null);

  // Form inputs
  const [formTitle, setFormTitle] = useState('');
  const [formVersion, setFormVersion] = useState('');
  const [formEffectiveDate, setFormEffectiveDate] = useState('');
  const [formContent, setFormContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [agList, empList] = await Promise.all([
        getAllComplianceAgreements(),
        fetchAllEmployees(),
      ]);
      setAgreements(agList);
      setEmployees(empList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setFormTitle('Standard International Manpower Deployment Agreement');
    // Suggest next minor version
    const latest = agreements[0];
    const nextVer = latest ? (parseFloat(latest.version) + 0.1).toFixed(1) : '1.0';
    setFormVersion(nextVer);
    setFormEffectiveDate(new Date().toISOString().split('T')[0]);
    setFormContent(
      latest?.content ||
        '1. RECRUITMENT TERMS AND DEPLOYMENT STANDARDS\nAll candidates must comply with host country immigration protocols.'
    );
    setErrorMessage(null);
    setShowCreateModal(true);
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser) return;
    if (!formTitle.trim() || !formVersion.trim() || !formContent.trim()) {
      setErrorMessage('Title, Version, and Content are required.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    try {
      await createDraftAgreement(
        {
          title: formTitle.trim(),
          companyName: settings.companyName,
          version: formVersion.trim(),
          content: formContent.trim(),
          effectiveDate: formEffectiveDate || new Date().toISOString().split('T')[0],
        },
        adminUser.email
      );
      setShowCreateModal(false);
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create draft agreement.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePublish = async (agreementId: string, version: string) => {
    if (!adminUser) return;
    const confirmed = window.confirm(
      `Are you sure you want to publish Version ${version}? Once published, its legal text can no longer be edited and it will immediately be presented to new applicants.`
    );
    if (!confirmed) return;

    setIsProcessing(true);
    try {
      await publishAgreementVersion(agreementId, adminUser.email);
      await loadData();
    } catch (err: any) {
      alert('Publishing error: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const openEditModal = (ag: ComplianceAgreement) => {
    if (ag.status === 'published') {
      alert('Published agreements cannot be edited. Please create a new version.');
      return;
    }
    setSelectedAgreement(ag);
    setFormTitle(ag.title);
    setFormVersion(ag.version);
    setFormEffectiveDate(ag.effectiveDate);
    setFormContent(ag.content);
    setErrorMessage(null);
    setShowEditModal(true);
  };

  const handleUpdateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser || !selectedAgreement) return;

    setIsProcessing(true);
    setErrorMessage(null);
    try {
      await updateDraftAgreement(
        selectedAgreement.agreementId,
        {
          title: formTitle.trim(),
          version: formVersion.trim(),
          effectiveDate: formEffectiveDate,
          content: formContent.trim(),
        },
        adminUser.email
      );
      setShowEditModal(false);
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update draft agreement.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper to count employees who accepted a specific version
  const getAcceptedCount = (version: string) => {
    return employees.filter((e) => e.acceptedAgreementVersion === version).length;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] sm:text-3xl leading-tight text-slate-900">
            Agreements
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
            Versioned agreements. Published text can never be edited; changes become a new version.
          </p>
        </div>

        {can('agreements.draft') && (
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-xs transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Draft New Version</span>
        </button>
        )}
      </div>

      {/* Immutability Protocol Banner */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-blue-950">Zero-Tamper Immutability Protocol:</span>
          <p className="mt-0.5 text-blue-800 leading-relaxed">
            Published agreements cannot be altered in-place. Modifying compliance policy necessitates drafting and
            publishing a new version. Existing employee signatures remain permanently bonded to the exact version snapshot they accepted.
          </p>
        </div>
      </div>

      {/* AGREEMENTS LIST */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-16 text-center text-xs text-slate-400">Loading agreements...</div>
        ) : agreements.length === 0 ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200">
            No agreements found. Click "Draft New Version" to create one.
          </div>
        ) : (
          agreements.map((ag) => {
            const acceptedCount = getAcceptedCount(ag.version);

            return (
              <div
                key={ag.agreementId}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 hover:border-slate-300 transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-base font-bold text-slate-900">{ag.title}</h2>
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                        v{ag.version}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          ag.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ag.status === 'draft'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {ag.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
                      <span className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        {ag.companyName}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Effective: {ag.effectiveDate}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        <span className="font-semibold text-slate-800">{acceptedCount}</span> candidates accepted
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAgreement(ag);
                        setShowPreviewModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    {ag.status === 'draft' && (
                      <>
                        {can('agreements.draft') && (
                        <button
                          type="button"
                          onClick={() => openEditModal(ag)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                          <span>Edit Draft</span>
                        </button>
                        )}

                        {can('agreements.publish') && (
                        <button
                          type="button"
                          onClick={() => handlePublish(ag.agreementId, ag.version)}
                          disabled={isProcessing}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Publish Version</span>
                        </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Excerpt */}
                <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 line-clamp-2 font-mono">
                  {ag.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CREATE DRAFT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 my-8">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Draft New Compliance Agreement Version
            </h3>

            <form onSubmit={handleCreateDraft} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Agreement Document Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Version Number (e.g. 1.1, 2.0)</label>
                  <input
                    type="text"
                    value={formVersion}
                    onChange={(e) => setFormVersion(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effective Date</label>
                  <input
                    type="date"
                    value={formEffectiveDate}
                    onChange={(e) => setFormEffectiveDate(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Full Agreement Content &amp; Clauses</label>
                  <textarea
                    rows={10}
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 font-mono text-xs leading-relaxed"
                    required
                  />
                </div>
              </div>

              {errorMessage && <p className="text-rose-600 font-semibold">{errorMessage}</p>}

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={isProcessing}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-xs"
                >
                  {isProcessing ? 'Saving Draft...' : 'Save Unpublished Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DRAFT MODAL */}
      {showEditModal && selectedAgreement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 my-8">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Edit Draft Agreement (v{selectedAgreement.version})
            </h3>

            <form onSubmit={handleUpdateDraft} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Agreement Document Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Version Number</label>
                  <input
                    type="text"
                    value={formVersion}
                    onChange={(e) => setFormVersion(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effective Date</label>
                  <input
                    type="date"
                    value={formEffectiveDate}
                    onChange={(e) => setFormEffectiveDate(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Agreement Content</label>
                  <textarea
                    rows={10}
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 font-mono text-xs leading-relaxed"
                    required
                  />
                </div>
              </div>

              {errorMessage && <p className="text-rose-600 font-semibold">{errorMessage}</p>}

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  disabled={isProcessing}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-xs"
                >
                  {isProcessing ? 'Updating...' : 'Update Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {showPreviewModal && selectedAgreement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Agreement Preview</span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{selectedAgreement.title}</h3>
                <p className="text-xs text-slate-500">
                  Version {selectedAgreement.version} &bull; Effective {selectedAgreement.effectiveDate} &bull; Status:{' '}
                  <span className="uppercase font-semibold">{selectedAgreement.status}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            <div className="mt-4 p-5 bg-slate-900 text-slate-200 rounded-xl text-xs leading-relaxed max-h-96 overflow-y-auto font-sans whitespace-pre-line border border-slate-800">
              {selectedAgreement.content}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-xl shadow-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
