import React, { useState, useEffect } from 'react';
import { documentPreview } from '../../mock/sampleDocs';
import { usePortal } from '../../hooks/usePortal';
import { IndiaDetails } from '../../components/console/IndiaDetails';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  User,
  Phone,
  Briefcase,
  FileText,
  FileCheck2,
  PenTool,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Edit3,
  Download,
  Eye,
  ZoomIn,
  ShieldCheck,
  Calendar,
  Building,
  Mail,
  MapPin,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  getEmployeeByApplicationId,
  fetchSubmissionDetails,
  fetchApplicationHistory,
  approveEmployeeApplication,
  rejectEmployeeApplication,
  requestApplicationCorrection,
  editEmployeeInformation,
} from '../../services/db';
import type {
  EmployeeApplication,
  SubmissionSnapshot,
  ApprovalHistoryItem,
} from '../../types';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const ApplicationDetailView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { adminUser } = useAuth();
  const { base, can } = usePortal();

  const [employee, setEmployee] = useState<EmployeeApplication | null>(null);
  const [submission, setSubmission] = useState<SubmissionSnapshot | null>(null);
  const [history, setHistory] = useState<ApprovalHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Workflow Dialog States
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSignatureZoom, setShowSignatureZoom] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<string | null>(null);

  // Action fields
  const [rejectionReason, setRejectionReason] = useState('');
  const [correctionNotes, setCorrectionNotes] = useState('');
  const [editReason, setEditReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Editable fields copy
  const [editableFields, setEditableFields] = useState<Partial<EmployeeApplication>>({});

  const loadAll = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const emp = await getEmployeeByApplicationId(id);
      setEmployee(emp);
      if (emp) {
        setEditableFields({
          fullName: emp.fullName,
          mobileNumber: emp.mobileNumber,
          email: emp.email,
          presentAddress: emp.presentAddress,
          permanentAddress: emp.permanentAddress,
          jobTitle: emp.jobTitle,
          department: emp.department,
          nationality: emp.nationality,
          idOrPassportNumber: emp.idOrPassportNumber,
          employeeId: emp.employeeId || '',
          recruitmentReference: emp.recruitmentReference || '',
        });

        const [sub, hist] = await Promise.all([
          emp.latestSubmissionId ? fetchSubmissionDetails(emp.latestSubmissionId) : null,
          fetchApplicationHistory(emp.applicationId),
        ]);
        setSubmission(sub);
        setHistory(hist);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-slate-400 text-xs">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
        <p>Loading application...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="p-8 text-center text-slate-500 text-xs">
        <p>Application {id} not found.</p>
        <Link to={`${base}/employees`} className="text-blue-600 underline mt-2 inline-block">
          Return to Employee Management
        </Link>
      </div>
    );
  }

  // Handle Approve
  const handleApprove = async () => {
    if (!adminUser) return;
    setIsProcessing(true);
    setActionError(null);
    try {
      await approveEmployeeApplication(employee.applicationId, {
        uid: adminUser.uid,
        email: adminUser.email,
        name: adminUser.name,
      });
      setShowApproveModal(false);
      await loadAll();
    } catch (e: any) {
      setActionError(e.message || 'Approval action failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Reject
  const handleReject = async () => {
    if (!adminUser) return;
    if (!rejectionReason.trim()) {
      setActionError('A valid rejection reason is mandatory.');
      return;
    }
    setIsProcessing(true);
    setActionError(null);
    try {
      await rejectEmployeeApplication(employee.applicationId, rejectionReason.trim(), {
        uid: adminUser.uid,
        email: adminUser.email,
        name: adminUser.name,
      });
      setShowRejectModal(false);
      await loadAll();
    } catch (e: any) {
      setActionError(e.message || 'Rejection action failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Correction Request
  const handleCorrection = async () => {
    if (!adminUser) return;
    if (!correctionNotes.trim()) {
      setActionError('Please specify the required corrections for the candidate.');
      return;
    }
    setIsProcessing(true);
    setActionError(null);
    try {
      await requestApplicationCorrection(employee.applicationId, correctionNotes.trim(), {
        uid: adminUser.uid,
        email: adminUser.email,
        name: adminUser.name,
      });
      setShowCorrectionModal(false);
      await loadAll();
    } catch (e: any) {
      setActionError(e.message || 'Correction request failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Edit Save
  const handleEditSave = async () => {
    if (!adminUser) return;
    if (!editReason.trim()) {
      setActionError('Please provide a justification reason for modifying this employee record.');
      return;
    }
    setIsProcessing(true);
    setActionError(null);
    try {
      await editEmployeeInformation(employee.applicationId, editableFields, editReason.trim(), {
        uid: adminUser.uid,
        email: adminUser.email,
        name: adminUser.name,
      });
      setShowEditModal(false);
      setEditReason('');
      await loadAll();
    } catch (e: any) {
      setActionError(e.message || 'Edit operation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Download Signature PNG
  const handleDownloadSignature = () => {
    if (!submission?.signatureDataUrl) return;
    const a = document.createElement('a');
    a.href = submission.signatureDataUrl;
    a.download = `signature_${employee.applicationId}.${submission.signatureDataUrl.startsWith('data:image/svg') ? 'svg' : 'png'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Breadcrumb & Action Toolbar */}
      {/* Back lives in the top bar (returns to the filtered list you came from) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[1.75rem] sm:text-3xl leading-tight text-slate-900">{employee.fullName}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span className="font-mono text-slate-900">{employee.applicationId}</span>
            <StatusBadge status={employee.status} size="md" />
            <span className="hidden sm:inline text-slate-400" aria-hidden>·</span>
            <span>{employee.jobTitle}</span>
          </div>
        </div>

        {/* Workflow Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {can('applications.edit') && (
          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-2xs transition"
          >
            <Edit3 className="w-3.5 h-3.5 text-blue-600" />
            <span>Edit Information</span>
          </button>
          )}

          {can('applications.decide') && employee.status !== 'Approved' && (
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setShowApproveModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve Application</span>
            </button>
          )}

          {can('applications.decide') && employee.status !== 'Rejected' && (
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setShowRejectModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition"
            >
              <XCircle className="w-3.5 h-3.5 text-rose-600" />
              <span>Reject</span>
            </button>
          )}

          {can('applications.correct') && employee.status !== 'Correction Requested' && employee.status !== 'Approved' && (
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setShowCorrectionModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-orange-700 bg-orange-50 border border-orange-200 hover:bg-orange-100 transition"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-orange-600" />
              <span>Request Correction</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT TWO COLUMNS: DETAILS */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal & Employment Details */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <User className="w-4 h-4 text-blue-600" />
                <span>1. Personal Information</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Full Legal Name</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{employee.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Date of Birth</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{employee.dob}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Gender</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{employee.gender}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Nationality</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{employee.nationality}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Passport / National ID #</span>
                  <span className="font-mono font-semibold text-blue-700 mt-0.5 block">
                    {employee.idOrPassportNumber}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Assigned Employee ID</span>
                  <span className="font-mono font-medium text-slate-700 mt-0.5 block">
                    {employee.employeeId || 'Not assigned yet'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Phone className="w-4 h-4 text-blue-600" />
                <span>2. Contact &amp; Residential Information</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Mobile Phone</span>
                  <span className="font-mono font-semibold text-slate-900 mt-0.5 block">
                    {employee.mobileNumber}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Email Address</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{employee.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Present Address</span>
                  <p className="font-medium text-slate-800 mt-0.5 leading-relaxed">{employee.presentAddress}</p>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Permanent Address</span>
                  <p className="font-medium text-slate-800 mt-0.5 leading-relaxed">{employee.permanentAddress}</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Briefcase className="w-4 h-4 text-blue-600" />
                <span>3. Employment &amp; Placement</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Position / Job Title</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{employee.jobTitle}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Department / Sector</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{employee.department}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Recruitment Reference</span>
                  <span className="font-medium text-slate-700 mt-0.5 block">
                    {employee.recruitmentReference || 'Direct Candidate Portal'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Indian identity, statutory and overseas details */}
          {employee.india && <IndiaDetails india={employee.india} />}

          {/* Supporting Documents Gallery */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>4. Supporting Documents ({employee.documents?.length || 0})</span>
            </h2>

            {!employee.documents || employee.documents.length === 0 ? (
              <p className="text-xs text-slate-400 mt-4">No documents uploaded.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                {employee.documents.map((docItem) => (
                  <div
                    key={docItem.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs"
                  >
                    <div className="overflow-hidden pr-2">
                      <span className="font-bold text-slate-900 block truncate">{docItem.type}</span>
                      <span className="text-[11px] text-slate-500 block truncate">{docItem.name}</span>
                      <span className="text-[10px] text-slate-400 block">
                        {(docItem.fileSize / 1024).toFixed(1)} KB
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {(docItem.dataUrl || docItem.storagePath?.startsWith('sample/')) && (
                        <button
                          type="button"
                          onClick={() => setPreviewDocument(documentPreview(employee, docItem) || null)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-white transition"
                          title="Preview Document"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Compliance Agreement Acceptance Snapshot */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileCheck2 className="w-4 h-4 text-blue-600" />
              <span>5. Compliance Agreement Acceptance Record</span>
            </h2>

            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Accepted Agreement Version:</span>
                <span className="font-semibold text-blue-700">
                  Version {submission?.acceptedAgreementVersion || employee.acceptedAgreementVersion}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Document Title:</span>
                <span className="font-semibold text-slate-900">
                  {submission?.acceptedAgreementTitle || 'Standard International Manpower Deployment Agreement'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Checkbox Selected:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  "I have read and agree to the Terms and Conditions." (True)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Acceptance Timestamp:</span>
                <span className="font-mono text-slate-800">
                  {submission?.acceptanceTimestamp
                    ? new Date(submission.acceptanceTimestamp).toLocaleString()
                    : new Date(employee.submittedAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DIGITAL SIGNATURE & AUDIT HISTORY */}
        <div className="space-y-6">
          {/* Handwritten Digital Signature Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <PenTool className="w-4 h-4 text-blue-600" />
                <span>Digital Signature</span>
              </h2>
              <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Sealed PNG
              </span>
            </div>

            {submission?.signatureDataUrl ? (
              <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center min-h-36 relative group">
                  <img
                    src={submission.signatureDataUrl}
                    alt="Captured Handwritten Digital Signature"
                    className="max-h-24 object-contain filter drop-shadow-xs"
                  />
                  <div className="absolute inset-0 bg-slate-900/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSignatureZoom(true)}
                      className="p-2 bg-white text-slate-900 rounded-lg shadow-md hover:bg-slate-100 transition"
                      title="Zoom full size"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSignature}
                      className="p-2 bg-white text-slate-900 rounded-lg shadow-md hover:bg-slate-100 transition"
                      title="Download PNG"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 space-y-1">
                  <div className="flex justify-between">
                    <span>Signature Format:</span>
                    <span className="font-semibold text-slate-700">PNG Lossless Image</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Captured At:</span>
                    <span className="font-mono text-slate-700">
                      {new Date(submission.submissionTimestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Storage Reference:</span>
                    <span className="font-mono text-[10px] text-slate-500 truncate max-w-[140px]">
                      {submission.signatureStoragePath || 'employee-signatures/' + employee.applicationId}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadSignature}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Original Signature PNG</span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-400">No signature image available in snapshot.</p>
            )}
          </div>

          {/* Application Workflow History Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Application Workflow History</span>
            </h2>

            {history.length === 0 ? (
              <p className="text-xs text-slate-400">No history events logged yet.</p>
            ) : (
              <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {history.map((hist) => (
                  <div key={hist.historyId} className="relative pl-7 text-xs">
                    <span
                      className={`absolute left-1.5 top-1 w-3 h-3 rounded-full border-2 bg-white ${
                        hist.actionType === 'approved'
                          ? 'border-emerald-600'
                          : hist.actionType === 'rejected'
                          ? 'border-rose-600'
                          : hist.actionType === 'correction_requested'
                          ? 'border-orange-500'
                          : 'border-blue-600'
                      }`}
                    />
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 capitalize">
                        {hist.actionType.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(hist.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    {hist.reason && <p className="text-slate-600 mt-1 leading-relaxed">{hist.reason}</p>}
                    {hist.adminEmail && (
                      <span className="text-[10px] text-slate-400 block mt-0.5">By: {hist.adminEmail}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: APPROVE CONFIRMATION */}
      {showApproveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Approve Employee Application</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Are you sure you want to approve application <span className="font-mono font-bold">{employee.applicationId}</span> for{' '}
              <span className="font-semibold">{employee.fullName}</span>?
            </p>
            <div className="mt-3 p-3 bg-emerald-50/70 rounded-xl text-xs text-emerald-900 border border-emerald-200">
              This action will update the official status to <span className="font-bold">Approved</span>, log your administrator
              UID and timestamp in the audit trail, and advance the candidate to international visa processing.
            </div>

            {actionError && <p className="mt-3 text-xs text-rose-600 font-semibold">{actionError}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowApproveModal(false)}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs"
              >
                {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>Confirm Approval</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REJECT CONFIRMATION */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <XCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Reject Employee Application</h3>
            <p className="text-xs text-slate-600 mt-1">
              Please provide a clear and mandatory reason for rejecting this candidate's application.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rejection Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Identity document expired / Medical fitness non-compliant / Incomplete credentials"
                className="w-full p-3 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {actionError && <p className="mt-3 text-xs text-rose-600 font-semibold">{actionError}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={isProcessing || !rejectionReason.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-xs"
              >
                {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                <span>Reject Application</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REQUEST CORRECTION */}
      {showCorrectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Request Application Correction</h3>
            <p className="text-xs text-slate-600 mt-1">
              Specify what changes the candidate must make before their application can proceed.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Correction Instructions <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={correctionNotes}
                onChange={(e) => setCorrectionNotes(e.target.value)}
                placeholder="e.g. Please re-upload a clear copy of your passport bio-page and verify contact phone."
                className="w-full p-3 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {actionError && <p className="mt-3 text-xs text-rose-600 font-semibold">{actionError}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCorrectionModal(false)}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCorrection}
                disabled={isProcessing || !correctionNotes.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-500 shadow-xs"
              >
                {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span>Send Correction Request</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT PERMITTED INFO */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 my-8">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Edit3 className="w-4 h-4 text-blue-600" />
              <span>Edit Permitted Employee Information</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              All administrative edits are recorded in the immutable audit log with a field diff comparison.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={editableFields.fullName || ''}
                  onChange={(e) => setEditableFields({ ...editableFields, fullName: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mobile Contact</label>
                <input
                  type="text"
                  value={editableFields.mobileNumber || ''}
                  onChange={(e) => setEditableFields({ ...editableFields, mobileNumber: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editableFields.email || ''}
                  onChange={(e) => setEditableFields({ ...editableFields, email: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Passport / National ID #</label>
                <input
                  type="text"
                  value={editableFields.idOrPassportNumber || ''}
                  onChange={(e) => setEditableFields({ ...editableFields, idOrPassportNumber: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  value={editableFields.jobTitle || ''}
                  onChange={(e) => setEditableFields({ ...editableFields, jobTitle: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={editableFields.department || ''}
                  onChange={(e) => setEditableFields({ ...editableFields, department: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Reason for Modification <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="e.g. Corrected candidate legal spelling per verified passport bio-data"
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white"
                />
              </div>
            </div>

            {actionError && <p className="mt-3 text-xs text-rose-600 font-semibold">{actionError}</p>}

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleEditSave}
                disabled={isProcessing || !editReason.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-xs"
              >
                {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>Save Administrative Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SIGNATURE ZOOM */}
      {showSignatureZoom && submission?.signatureDataUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Original Handwritten Digital Signature (Full Size)</h3>
              <button
                type="button"
                onClick={() => setShowSignatureZoom(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                &times;
              </button>
            </div>
            <div className="p-6 bg-slate-50 rounded-xl my-4 flex items-center justify-center border border-slate-200">
              <img
                src={submission.signatureDataUrl}
                alt="Full Size Digital Signature"
                className="max-h-64 object-contain"
              />
            </div>
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>Candidate: {employee.fullName}</span>
              <button
                type="button"
                onClick={handleDownloadSignature}
                className="inline-flex items-center gap-1.5 text-blue-600 hover:underline font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DOCUMENT PREVIEW */}
      {previewDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Document Bio-Preview</h3>
              <button
                type="button"
                onClick={() => setPreviewDocument(null)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                &times;
              </button>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl my-4 max-h-[70vh] overflow-auto flex items-center justify-center border border-slate-200">
              {previewDocument.startsWith('data:application/pdf') ? (
                <iframe src={previewDocument} className="w-full h-96 rounded-lg" title="Document Preview" />
              ) : (
                <img src={previewDocument} alt="Uploaded Supporting Document" className="max-h-96 object-contain" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
