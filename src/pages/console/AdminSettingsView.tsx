import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building,
  Mail,
  Phone,
  MapPin,
  Award,
  ShieldCheck,
  CheckCircle2,
  Users,
  Plus,
  Trash2,
  FileText,
  AlertCircle,
  Loader2,
  Database,
  Download,
  RotateCcw,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { resetDatabaseAs, exportDatabaseAs, setBusinessMode } from '../../services/db';
import { usePortal } from '../../hooks/usePortal';
import { NoAccess } from '../../layouts/ConsoleLayout';
import type { BusinessMode } from '../../types';

export const AdminSettingsView: React.FC = () => {
  const { settings, saveSettings, refreshSettings } = useSettings();
  const { can } = usePortal();
  const { adminUser } = useAuth();

  // Settings form
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [contactPhone, setContactPhone] = useState(settings.contactPhone);
  const [address, setAddress] = useState(settings.address);
  const [licenseNumber, setLicenseNumber] = useState(settings.licenseNumber);

  const [documentReqs, setDocumentReqs] = useState(settings.documentRequirements);
  const [dbBusy, setDbBusy] = useState(false);
  const [modeBusy, setModeBusy] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // The document checklist changes with the business mode
  useEffect(() => {
    setDocumentReqs(settings.documentRequirements);
  }, [settings.businessMode, settings.documentRequirements]);

  const mode: BusinessMode = settings.businessMode ?? 'overseas';

  const handleModeChange = async (next: BusinessMode) => {
    if (!adminUser || next === mode) return;
    const ok = window.confirm(
      next === 'domestic'
        ? 'Switch to Company / Startup (India hiring)?\n\nThe registration form, document checklist, agreement and candidate lists will change to India hiring. Overseas records are kept and come back if you switch again.'
        : 'Switch to Overseas Recruitment Agency?\n\nThe registration form, document checklist, agreement and candidate lists will change to overseas recruitment. India-hiring records are kept and come back if you switch again.'
    );
    if (!ok) return;
    setModeBusy(true);
    try {
      await setBusinessMode(next, adminUser.email);
      await refreshSettings();
      setSaveMessage(`Business mode changed to ${next === 'domestic' ? 'Company / Startup (India hiring)' : 'Overseas Recruitment Agency'}.`);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setModeBusy(false);
    }
  };

  const handleSaveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser) return;
    setIsSaving(true);
    setSaveMessage(null);
    try {
      await saveSettings(
        {
          companyName: companyName.trim(),
          contactEmail: contactEmail.trim(),
          contactPhone: contactPhone.trim(),
          address: address.trim(),
          licenseNumber: licenseNumber.trim(),
          documentRequirements: documentReqs,
        },
        adminUser.email
      );
      setSaveMessage('Company profile and document requirements saved successfully.');
    } catch (e: any) {
      alert('Save failed: ' + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleDocRequired = (id: string) => {
    setDocumentReqs((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, required: !doc.required } : doc))
    );
  };

  const handleDownloadDatabase = async () => {
    if (!adminUser) return;
    const data = await exportDatabaseAs(adminUser);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex-mock-database-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDatabase = async () => {
    const ok = window.confirm(
      'Reset the local database to the original sample data?\n\n' +
        'All applications, agreements, settings and staff accounts created in this browser will be replaced. This cannot be undone.'
    );
    if (!ok) return;
    setDbBusy(true);
    try {
      if (!adminUser) return;
      await resetDatabaseAs(adminUser);
      // Reload so every screen and the signed-in session read the fresh data
      window.location.assign('/admin');
    } finally {
      setDbBusy(false);
    }
  };

  if (!can('settings.manage')) return <NoAccess what="company settings" />;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-[1.75rem] sm:text-3xl leading-tight text-slate-900">Company Settings</h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
          Business mode, company profile, document checklist and the local database. Staff accounts are managed under Staff &amp; Roles.
        </p>
      </div>

      {/* BUSINESS MODE */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
        <h2 className="text-base font-bold text-slate-900">Business mode</h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Choose what this portal is used for. It changes the public website, the registration form, the document
          checklist, the agreement and which candidate records are shown. Records of the other mode are kept.
        </p>
        <div className="mt-5 grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Business mode">
          {([
            ['overseas', 'Overseas Recruitment Agency', 'Place Indian workers with foreign employers: passport, ECR/ECNR, eMigrate, PBBY, destination country, service-charge receipt.'],
            ['domestic', 'Company / Startup (India hiring)', 'Onboard your own employees in India: offer and joining details, CTC, PF / ESI, tax regime, previous employer, background check.'],
          ] as const).map(([value, title, desc]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              disabled={modeBusy}
              onClick={() => handleModeChange(value)}
              className={`text-left p-4 rounded-lg border transition-colors disabled:opacity-60 ${
                mode === value ? 'border-blue-700 bg-blue-50 ring-1 ring-blue-700' : 'border-slate-300 hover:border-slate-500'
              }`}
            >
              <span className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">{title}</span>
                {mode === value && <span className="text-[11px] font-semibold text-blue-800">Current</span>}
              </span>
              <span className="block mt-1.5 text-xs text-slate-600 leading-relaxed">{desc}</span>
            </button>
          ))}
        </div>
      </section>

      {saveMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* COMPANY PROFILE FORM */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-600" />
            <span>Company Branding &amp; Headquarters</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Displayed on candidate agreements, receipts, registration headers, and system exports.
          </p>
        </div>

        <form onSubmit={handleSaveCompanyProfile} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Company Display Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Support Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Support Telephone Hotline</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">International Manpower License #</label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Headquarters Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
                required
              />
            </div>
          </div>

          {/* DOCUMENT REQUIREMENTS TOGGLES */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Document Upload Requirements Configuration</span>
            </h3>

            <div className="space-y-3">
              {documentReqs.map((req) => (
                <div
                  key={req.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <span className="font-semibold text-slate-900 block">{req.label}</span>
                    <span className="text-[11px] text-slate-500">
                      Formats: {req.allowedFormats.map((f) => f.split('/')[1].toUpperCase()).join(', ')} &bull; Max {req.maxSizeMB}MB
                    </span>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={req.required}
                      onChange={() => handleToggleDocRequired(req.id)}
                      className="w-4 h-4 text-blue-600 rounded-sm"
                    />
                    <span className={`text-xs font-semibold ${req.required ? 'text-rose-600' : 'text-slate-500'}`}>
                      {req.required ? 'Mandatory Field' : 'Optional Field'}
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-xs transition"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Save System Settings</span>
            </button>
          </div>
        </form>
      </div>

      {/* LOCAL DATABASE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-600" />
          <span>Local Database</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          All data is stored locally in this browser. Nothing is sent to an external server. Download a copy as
          JSON (password hashes are left out), or restore the original sample data: 1,100 overseas candidates and 900 India-hiring employees from all 36 states & UTs, and 8 staff accounts.
        </p>
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleDownloadDatabase}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download as JSON
          </button>
          {can('database.manage') && (
            <button
              type="button"
              onClick={handleResetDatabase}
              disabled={dbBusy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-rose-700 bg-white border border-rose-300 hover:bg-rose-50 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to sample data
            </button>
          )}
        </div>
      </div>

    </div>
  );
};
