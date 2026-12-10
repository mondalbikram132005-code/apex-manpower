import React from 'react';
import { BackButton } from '../../components/ui/BackButton';
import { useLocation, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Search,
  Printer,
  ShieldCheck,
  Calendar,
  Briefcase,
  User,
  ArrowRight,
  FileSignature,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export const ConfirmationPage: React.FC = () => {
  const location = useLocation();
  const { settings } = useSettings();
  const state = (location.state as any) || {};

  const applicationId = state.applicationId || 'APP-2026-94812';
  const fullName = state.fullName || 'Candidate';
  const jobTitle = state.jobTitle || 'Registered Position';
  const agreementVersion = state.agreementVersion || '1.0';
  const submittedAt = state.submittedAt ? new Date(state.submittedAt).toLocaleString() : new Date().toLocaleString();

  const [copied, setCopied] = React.useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(applicationId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <BackButton fallback="/" label="Home" className="-ml-1.5 mb-4" />
        {/* Main Confirmation Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden text-center">
          {/* Top Green Accent Header */}
          <div className="bg-blue-800 py-10 px-6 text-white">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-inner">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Your application has been submitted successfully.
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-emerald-100 max-w-md mx-auto">
              Your registration records, compliance agreement acceptance, and handwritten digital signature have been securely logged.
            </p>
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* Unique Reference Number Highlight Box */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Your Unique Application Reference ID
              </span>
              <div className="flex items-center justify-center gap-3 mt-1">
                <span className="text-2xl sm:text-3xl font-mono font-extrabold text-blue-600 tracking-wider">
                  {applicationId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="p-2 text-slate-500 hover:text-blue-600 hover:bg-white rounded-xl border border-slate-200 shadow-2xs transition"
                  title="Copy Reference ID"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              {copied && <p className="text-[11px] text-emerald-600 font-semibold mt-1">Copied to clipboard!</p>}
              <p className="text-[11px] text-slate-400 mt-2">
                Keep this reference number safe. You will need it along with your Passport/ID to track your application status.
              </p>
            </div>

            {/* Submission Details Summary */}
            <div className="text-left border border-slate-200 rounded-2xl p-5 space-y-3 text-xs bg-white">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="font-semibold text-slate-500">Current Application Status:</span>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-bold border border-amber-200 text-xs">
                  Pending Review
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" /> Candidate Legal Name:
                </span>
                <span className="font-semibold text-slate-900">{fullName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" /> Position / Job Title:
                </span>
                <span className="font-semibold text-slate-900">{jobTitle}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <FileSignature className="w-3.5 h-3.5 text-slate-400" /> Accepted Compliance Version:
                </span>
                <span className="font-semibold text-blue-600">Version {agreementVersion}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Submission Timestamp:
                </span>
                <span className="font-semibold text-slate-900">{submittedAt}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" /> Issuing Company:
                </span>
                <span className="font-semibold text-slate-900">{settings.companyName}</span>
              </div>
            </div>

            {/* Next Steps Card */}
            <div className="text-left bg-blue-50/60 rounded-2xl p-5 border border-blue-100 text-xs text-blue-900 space-y-2">
              <h3 className="font-bold text-sm text-blue-950">Next Steps in the Deployment Workflow:</h3>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                <li>Agency compliance officers will verify your identity records and uploaded documents.</li>
                <li>If any corrections or additional certifications are required, your status will indicate a correction request.</li>
                <li>Upon administrative approval, your file will advance to embassy medical and foreign work permit processing.</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/status"
                state={{ prefillAppId: applicationId }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/20 transition"
              >
                <Search className="w-4 h-4" />
                <span>Track Application Status</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={handlePrint}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition shadow-2xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Application Receipt</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
