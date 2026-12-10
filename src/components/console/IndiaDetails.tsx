import React from 'react';
import { Briefcase, Landmark, Plane, ShieldCheck, Users } from 'lucide-react';
import type { IndiaProfile, IndianAddress } from '../../types';

const Field: React.FC<{ label: string; value?: React.ReactNode; mono?: boolean }> = ({ label, value, mono }) => (
  <div>
    <span className="text-slate-400 block text-[11px]">{label}</span>
    <span className={`mt-0.5 block text-slate-900 ${mono ? 'font-mono' : 'font-medium'}`}>
      {value === undefined || value === null || value === '' ? <span className="text-slate-400 font-sans">Not provided</span> : value}
    </span>
  </div>
);

const Group: React.FC<{ title: string; icon: React.ElementType; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
  <div>
    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
      <Icon className="w-3.5 h-3.5" />
      {title}
    </h3>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">{children}</div>
  </div>
);

const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : undefined;
const fmtAddress = (a?: IndianAddress) =>
  a ? `${a.line1}${a.line2 ? ', ' + a.line2 : ''}, ${a.city}, ${a.district}, ${a.state} – ${a.pinCode}` : undefined;
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Indian identity, statutory and overseas-employment details for one application. */
export const IndiaDetails: React.FC<{ india: IndiaProfile }> = ({ india }) => {
  const p = india.passport;
  const o = india.overseas;
  const passportDaysLeft = p ? Math.round((new Date(p.expiryDate).getTime() - Date.now()) / 86_400_000) : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-7">
      <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
        <ShieldCheck className="w-4 h-4 text-blue-600" />
        <span>{india.joining ? 'Identity, Joining & Statutory Details' : 'Indian Identity, Statutory & Overseas Details'}</span>
      </h2>

      <Group title="Identity" icon={ShieldCheck}>
        <Field label="Father's / Spouse's name" value={india.fatherOrSpouseName} />
        <Field label="Marital status" value={india.maritalStatus} />
        <Field label="PAN" value={india.pan} mono />
        <Field label="Aadhaar (masked, voluntary)" value={india.aadhaarMasked} mono />
        <Field label="Identity verified via" value={india.identityVerifiedVia} />
        <Field label="Voter ID (EPIC)" value={india.voterId} mono />
        {p && <Field label="Passport file no." value={p.fileNumber} mono />}
        {p && <Field label="Place of issue" value={p.placeOfIssue} />}
        {p && <Field
          label="Passport validity"
          value={
            p && (
              <>
                {fmtDate(p.issueDate)} – {fmtDate(p.expiryDate)}
                {passportDaysLeft !== null && passportDaysLeft < 183 && (
                  <span className="ml-1 text-rose-600 font-semibold">(under 6 months left)</span>
                )}
              </>
            )
          }
        />}
        {!india.joining && <Field
          label="Emigration status"
          value={
            p && (
              <span className={p.ecrStatus === 'ECR' ? 'text-amber-700 font-semibold' : ''}>
                {p.ecrStatus === 'ECR' ? 'ECR – emigration check required' : 'ECNR – not required'}
              </span>
            )
          }
        />}
        <Field label="Qualification" value={india.qualification} />
        <Field label="Experience" value={india.experienceYears !== undefined ? `${india.experienceYears} ${india.experienceYears === 1 ? 'year' : 'years'}` : undefined} />
      </Group>

      <Group title="Addresses & family" icon={Users}>
        <div className="col-span-2 sm:col-span-3 grid sm:grid-cols-2 gap-4">
          <Field label="Present address" value={fmtAddress(india.presentAddressParts)} />
          <Field label="Permanent address" value={fmtAddress(india.permanentAddressParts)} />
        </div>
        <Field
          label="Emergency contact"
          value={india.emergencyContact && `${india.emergencyContact.name} (${india.emergencyContact.relation}), ${india.emergencyContact.mobile}`}
        />
        <Field
          label="Nominee"
          value={india.nominee && `${india.nominee.name} (${india.nominee.relation}), ${india.nominee.sharePercent}%`}
        />
      </Group>

      <Group title="Statutory & bank" icon={Landmark}>
        <Field label="EPF UAN" value={india.uan} mono />
        <Field label="ESIC IP number" value={india.esicIpNumber} mono />
        <Field label="Bank" value={india.bank?.bankName} />
        <Field label="Account (masked)" value={india.bank?.accountMasked} mono />
        <Field label="IFSC" value={india.bank?.ifsc} mono />
        <Field label="Record retained until" value={fmtDate(india.retainUntil)} />
      </Group>

      {india.joining && (
        <Group title="Joining details" icon={Briefcase}>
          <Field label="Designation" value={india.joining.designation} />
          <Field label="Work location" value={`${india.joining.workLocation.city}, ${india.joining.workLocation.state}`} />
          <Field label="Employment type" value={india.joining.employmentType} />
          <Field label="Date of joining" value={fmtDate(india.joining.dateOfJoining)} />
          <Field label="Annual CTC" value={inr(india.joining.annualCtcInr)} />
          <Field label="Probation" value={india.joining.probationMonths ? `${india.joining.probationMonths} months` : 'None'} />
          <Field label="Reporting manager" value={india.joining.reportingManager} />
          <Field label="Tax regime" value={`${india.joining.taxRegime} regime`} />
          <Field label="PF member earlier" value={india.joining.pfMemberEarlier ? 'Yes (transfer existing UAN)' : 'No (new UAN)'} />
          <Field
            label="Previous employer"
            value={india.joining.previousEmployer && `${india.joining.previousEmployer.name} (${india.joining.previousEmployer.lastDesignation}), relieved ${fmtDate(india.joining.previousEmployer.relievingDate) ?? '–'}`}
          />
          <Field
            label="Background check"
            value={
              india.joining.backgroundCheck && (
                <span className={india.joining.backgroundCheck === 'Clear' ? 'text-emerald-700 font-semibold' : india.joining.backgroundCheck === 'Pending' ? 'text-amber-700' : 'text-rose-700 font-semibold'}>
                  {india.joining.backgroundCheck}
                </span>
              )
            }
          />
        </Group>
      )}

      {!india.joining && <Group title="Overseas placement" icon={Plane}>
        <Field label="Destination" value={india.destinationCountry} />
        <Field label="Foreign employer" value={india.foreignEmployer} />
        <Field
          label="Offered monthly salary"
          value={india.offeredSalary && `${india.offeredSalary.amount.toLocaleString('en-IN')} ${india.offeredSalary.currency}`}
        />
        <Field label="eMigrate reference" value={o?.eMigrateReference} mono />
        <Field label="Emigration clearance no." value={o?.emigrationClearanceNo ?? (p?.ecrStatus === 'ECNR' ? 'Not required (ECNR)' : undefined)} mono />
        <Field label="PBBY insurance policy" value={o?.pbbyPolicyNo ?? (p?.ecrStatus === 'ECNR' ? 'Not required (ECNR)' : undefined)} mono />
        <Field
          label="Service charge receipt"
          value={o?.serviceCharge && `${o.serviceCharge.receiptNo}: ${inr(o.serviceCharge.amountInr)} + GST ${inr(o.serviceCharge.gstInr)}`}
        />
        <Field label="Visa number" value={o?.visaNumber} mono />
        <Field label="Expected deployment" value={fmtDate(o?.expectedDeploymentDate)} />
      </Group>}
    </div>
  );
};
