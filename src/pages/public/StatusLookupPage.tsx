import React, { useState, useEffect } from 'react';
import { BackButton } from '../../components/ui/BackButton';
import { useSettings } from '../../context/SettingsContext';
import { useLocation } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  User,
  Briefcase,
  FileText,
  Loader2,
  Calendar,
  RefreshCw,
  ShieldCheck,
  ArrowRight,
  FileSignature,
  FileCheck2,
} from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  verifyEmployeeLookup,
  resubmitCorrectedApplication,
  getActiveComplianceAgreement,
} from '../../services/db';
import type { EmployeeApplication, ComplianceAgreement } from '../../types';
import { SignatureCanvas } from '../../components/signature/SignaturePad';

export const StatusLookupPage: React.FC = () => {
  const { settings } = useSettings();
  const location = useLocation();
  const prefill = (location.state as any)?.prefillAppId || '';

  const [applicationId, setApplicationId] = useState(prefill);
  const [verificationKey, setVerificationKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employee, setEmployee] = useState<EmployeeApplication | null>(null);

  // Correction Workflow State
  const [isResubmitting, setIsResubmitting] = useState(false);
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [correctionFields, setCorrectionFields] = useState<Partial<EmployeeApplication>>({});
  const [renewSignature, setRenewSignature] = useState(false);
  const [newSignatureUrl, setNewSignatureUrl] = useState('');
  const [activeAgreement, setActiveAgreement] = useState<ComplianceAgreement | null>(null);
  const [resubmitSuccess, setResubmitSuccess] = useState(false);

  useEffect(() => {
    getActiveComplianceAgreement().then(setActiveAgreement).catch(console.error);
  }, []);

  const handleLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!applicationId.trim() || !verificationKey.trim()) {
      setError('Please enter both your Application Reference ID and your Passport / National ID or Email.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResubmitSuccess(false);

    try {
      const result = await verifyEmployeeLookup(applicationId.trim(), verificationKey.trim());
      if (result) {
        setEmployee(result);
        setCorrectionFields({
          mobileNumber: result.mobileNumber,
          email: result.email,
          presentAddress: result.presentAddress,
          permanentAddress: result.permanentAddress,
          jobTitle: result.jobTitle,
          department: result.department,
        });
      } else {
        setError('No application found matching that Reference ID and ID/Passport number. Please check your credentials.');
        setEmployee(null);
      }
    } catch (err: any) {
      setError('Failed to verify application status. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResubmit = async () => {
    if (!employee || !activeAgreement) return;
    setIsResubmitting(true);
    setError(null);

    try {
      await resubmitCorrectedApplication(
        employee.applicationId,
        correctionFields,
        activeAgreement,
        renewSignature ? newSignatureUrl : undefined
      );

      setResubmitSuccess(true);
      setShowCorrectionForm(false);
      // Refresh status
      const updated = await verifyEmployeeLookup(employee.applicationId, verificationKey);
      if (updated) setEmployee(updated);
    } catch (err: any) {
      setError('Resubmission failed: ' + err.message);
    } finally {
      setIsResubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <BackButton fallback="/" label="Home" className="-ml-1.5 -mb-4" />
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold mb-3">
            <Search className="w-3.5 h-3.5" />
            <span>Secure Real-Time Verification</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Application Status Tracking
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Verify the live approval status of your international employee registration and compliance records.
          </p>
        </div>

        {/* Search Card */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 sm:p-8">
          <form onSubmit={handleLookup} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Application Reference ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={applicationId}
                  onChange={(e) => setApplicationId(e.target.value.toUpperCase())}
                  placeholder={settings.businessMode === 'domestic' ? 'e.g. EMP-2026-48213' : 'e.g. APP-2026-94812'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono uppercase bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {settings.businessMode === 'domestic' ? 'PAN or email' : 'Passport number or email'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={verificationKey}
                  onChange={(e) => setVerificationKey(e.target.value)}
                  placeholder={settings.businessMode === 'domestic' ? 'e.g. ABCPV1234K or name@example.com' : 'e.g. Z5521846 or name@example.com'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {resubmitSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                <span>Your corrected application has been resubmitted successfully and is now Pending Review.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-sm focus:outline-hidden disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Searching records...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Verify Application Status</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Result Card */}
        {employee && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            {/* Status Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Application Reference
                </span>
                <h2 className="text-xl font-mono font-bold text-slate-900 mt-0.5">{employee.applicationId}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Submitted: {new Date(employee.submittedAt).toLocaleDateString()} &bull; Accepted Agreement: v{employee.acceptedAgreementVersion}
                </p>
              </div>

              <div>
                <StatusBadge status={employee.status} size="lg" />
              </div>
            </div>

            {/* Status explanation notice based on current status */}
            {employee.status === 'Approved' && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-emerald-950">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Application Formally Approved
                </p>
                <p>
                  Your registration, compliance agreement, and digital signature have passed verification.
                  The agency operations team is now initiating host nation visa clearance and pre-deployment logistics.
                </p>
              </div>
            )}

            {employee.status === 'Pending Review' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-amber-950">
                  <Clock className="w-4 h-4 text-amber-600" /> Under Administrative Review
                </p>
                <p>
                  Your documents and compliance agreement have been logged in the system. An authorized compliance
                  officer is currently validating your credentials against employer requisitions.
                </p>
              </div>
            )}

            {employee.status === 'Rejected' && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-rose-950">
                  <XCircle className="w-4 h-4 text-rose-600" /> Application Rejected
                </p>
                <p>
                  Reason: {employee.rejectionReason || 'Did not meet international placement qualification standards.'}
                </p>
              </div>
            )}

            {employee.status === 'Correction Requested' && (
              <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-950 text-xs space-y-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-orange-900">Correction Requested by Reviewer</p>
                    <p className="mt-1 text-xs text-orange-800 leading-relaxed font-medium">
                      "{employee.correctionNotes || 'Please review your uploaded information and update the requested fields.'}"
                    </p>
                  </div>
                </div>

                {!showCorrectionForm ? (
                  <button
                    type="button"
                    onClick={() => setShowCorrectionForm(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-500 transition shadow-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Open Correction &amp; Resubmission Form</span>
                  </button>
                ) : null}
              </div>
            )}

            {/* CORRECTION & RESUBMISSION FORM */}
            {showCorrectionForm && (
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-300 space-y-5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-orange-600" />
                    <span>Update Permitted Fields &amp; Resubmit</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowCorrectionForm(false)}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Mobile Phone Number</label>
                    <input
                      type="text"
                      value={correctionFields.mobileNumber || ''}
                      onChange={(e) => setCorrectionFields({ ...correctionFields, mobileNumber: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={correctionFields.email || ''}
                      onChange={(e) => setCorrectionFields({ ...correctionFields, email: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Present Address</label>
                    <textarea
                      rows={2}
                      value={correctionFields.presentAddress || ''}
                      onChange={(e) => setCorrectionFields({ ...correctionFields, presentAddress: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Permanent Address</label>
                    <textarea
                      rows={2}
                      value={correctionFields.permanentAddress || ''}
                      onChange={(e) => setCorrectionFields({ ...correctionFields, permanentAddress: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Position / Job Title</label>
                    <input
                      type="text"
                      value={correctionFields.jobTitle || ''}
                      onChange={(e) => setCorrectionFields({ ...correctionFields, jobTitle: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Department</label>
                    <input
                      type="text"
                      value={correctionFields.department || ''}
                      onChange={(e) => setCorrectionFields({ ...correctionFields, department: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                </div>

                {/* Option to provide a new digital signature */}
                <div className="pt-2 border-t border-slate-200">
                  <label className="flex items-center gap-2 cursor-pointer mb-3">
                    <input
                      type="checkbox"
                      checked={renewSignature}
                      onChange={(e) => setRenewSignature(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded-sm"
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      I want to provide a renewed handwritten digital signature
                    </span>
                  </label>

                  {renewSignature && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <SignatureCanvas
                        onSignatureCaptured={setNewSignatureUrl}
                        disabled={isResubmitting}
                      />
                    </div>
                  )}
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCorrectionForm(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleResubmit}
                    disabled={isResubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-sm disabled:opacity-50"
                  >
                    {isResubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Resubmitting Correction...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Submit Corrections</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Candidate Details Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block text-xs uppercase tracking-wider">Candidate Identity</span>
                <div className="flex justify-between">
                  <span className="text-slate-500">Legal Name:</span>
                  <span className="font-semibold text-slate-900">{employee.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date of Birth:</span>
                  <span className="font-semibold text-slate-900">{employee.dob}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Nationality:</span>
                  <span className="font-semibold text-slate-900">{employee.nationality}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">ID / Passport #:</span>
                  <span className="font-mono font-semibold text-slate-900">{employee.idOrPassportNumber}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block text-xs uppercase tracking-wider">Placement Details</span>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Position:</span>
                  <span className="font-semibold text-slate-900">{employee.jobTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department / Sector:</span>
                  <span className="font-semibold text-slate-900">{employee.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Contact Mobile:</span>
                  <span className="font-semibold text-slate-900">{employee.mobileNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Documents Attached:</span>
                  <span className="font-semibold text-blue-600">{employee.documents?.length || 0} files</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
