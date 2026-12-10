/**
 * Indian sample database, generated deterministically (same data on every reset):
 *   • ~1,100 overseas-recruitment candidates from all 36 states & UTs (mode "overseas")
 *   • ~900 employees joining a company in India across 60 occupations (mode "domestic", see ./domestic.ts)
 *   • 8 staff/admin accounts across the five roles in lib/access.ts
 *
 * Every person, employer and number is fictitious. Formats follow Indian
 * rules (PAN, masked Aadhaar with valid checksum, PIN codes, IFSC, UAN,
 * ECR/ECNR passports) and pass the validators in src/lib/india.ts.
 */
import type {
  ApprovalHistoryItem,
  AuditLogItem,
  CompanySettings,
  ComplianceAgreement,
  ConsentRecord,
  DataRequest,
  EmployeeApplication,
  Grievance,
  IndianAddress,
  SubmissionSnapshot,
  UploadedDocument,
} from '../../types';
import { formatIndianMobile, maskAadhaar, maskTail, verhoeffCheckDigit } from '../../lib/india';
import {
  BANKS,
  CITIES,
  CORRECTION_NOTES,
  DESTINATIONS,
  GRIEVANCE_CATEGORIES,
  JOBS,
  NAMES,
  REJECTION_REASONS,
  STREETS,
  type CityInfo,
  type Destination,
  type JobInfo,
} from '../../data/india-data';
import { makeSignatureSvg, seededRandom } from '../images';
import { hashPassword } from '../crypto';
import { SCHEMA_VERSION, type MockDatabase, type StoredAdmin } from '../store';
import { DEFAULT_SETTINGS } from '../../data/settings';
import { DOMESTIC_AGREEMENTS, generateDomestic } from './domestic';
import { SECTOR_TO_CATEGORY, type CurrentStatus } from '../../data/occupations';

/** How many candidates to generate */
export const CANDIDATE_COUNT = 1100;

// ---------------------------------------------------------------------------
// Agency settings
// ---------------------------------------------------------------------------

export { DEFAULT_SETTINGS };

const reqLabel = (id: string) => DEFAULT_SETTINGS.documentRequirements.find((r) => r.id === id)!.label;

// ---------------------------------------------------------------------------
// Admins (sign in with the part of the email before @, e.g. "admin")
// ---------------------------------------------------------------------------

const ADMIN_SEED: (Omit<StoredAdmin, 'passwordHash'> & { password: string })[] = [
  // Administrator Login → Admin Console
  { uid: 'adm-001', email: 'admin@apexmanpower.in', name: 'Vikram Mehta', role: 'super_admin', status: 'active', createdAt: '2025-12-01T04:30:00.000Z', password: 'admin' },
  { uid: 'adm-002', email: 'operations@apexmanpower.in', name: 'Kavita Rao', role: 'operations_admin', status: 'active', createdAt: '2025-12-01T04:30:00.000Z', password: 'operations' },
  // Staff Login → Staff Workspace
  { uid: 'stf-001', email: 'compliance@apexmanpower.in', name: 'Priya Nair', role: 'compliance_officer', status: 'active', createdAt: '2025-12-01T04:30:00.000Z', password: 'compliance' },
  { uid: 'stf-002', email: 'sneha.kulkarni@apexmanpower.in', name: 'Sneha Kulkarni', role: 'compliance_officer', status: 'active', createdAt: '2026-02-02T04:30:00.000Z', password: 'Sneha@2026' },
  { uid: 'stf-003', email: 'recruiter@apexmanpower.in', name: 'Arjun Iyer', role: 'recruitment_executive', status: 'active', createdAt: '2025-12-15T04:30:00.000Z', password: 'recruiter' },
  { uid: 'stf-004', email: 'farhan.qureshi@apexmanpower.in', name: 'Farhan Qureshi', role: 'recruitment_executive', status: 'active', createdAt: '2026-03-10T04:30:00.000Z', password: 'Farhan@2026' },
  { uid: 'stf-005', email: 'auditor@apexmanpower.in', name: 'Meera Joshi', role: 'auditor', status: 'active', createdAt: '2026-04-01T04:30:00.000Z', password: 'auditor' },
  { uid: 'stf-006', email: 'rohit.bansal@apexmanpower.in', name: 'Rohit Bansal', role: 'compliance_officer', status: 'suspended', createdAt: '2026-01-20T04:30:00.000Z', password: 'Rohit@2026' },
];

// ---------------------------------------------------------------------------
// Compliance agreements
// ---------------------------------------------------------------------------

const AGREEMENT_TITLE = 'Overseas Employment Recruitment & Compliance Agreement';

const C1 = `1. APPOINTMENT AND SCOPE OF RECRUITMENT
Apex Global Manpower Services Pvt. Ltd. ("the Agency") holds Recruiting Agent Registration Certificate No. B-0847/MUM/PER/1000+/5/9634/2019 issued by the Protector General of Emigrants under the Emigration Act, 1983. The Agency sources, screens and facilitates the placement of candidates with verified foreign employers. By submitting this application, the Candidate affirms that all information supplied is truthful, complete and verifiable.`;

const C2 = `2. DOCUMENTS, TRADE TEST AND MEDICAL FITNESS
The Candidate agrees to provide a valid passport, educational and trade certificates and employment records, and to undergo the trade test and pre-deployment medical examination required by the employer. Submitting forged or false documents is an offence under the Bharatiya Nyaya Sanhita, 2023 and will lead to disqualification.`;

const C3 = `3. CONDUCT AND HOST-COUNTRY LAWS
After deployment, the Candidate shall follow the laws, customs and immigration rules of the host country and the lawful workplace policies of the employer.`;

const C4_V1 = `4. REMUNERATION AND REPATRIATION
Salary, overtime, accommodation, medical insurance and return travel are governed by the employment contract between the Candidate and the foreign employer, attested where required. The Agency follows a zero unlawful recruitment fee policy.`;

const C4_V11 = `4. REMUNERATION, SERVICE CHARGE AND REPATRIATION
Salary, overtime, accommodation, medical insurance and return travel are governed by the employment contract between the Candidate and the foreign employer, which shall not be below the minimum referral wage notified by the Ministry of External Affairs. The Agency shall not collect any amount beyond the service charge permitted under the Emigration Rules, 1983, and only against an official GST receipt. Candidates holding ECR passports will be covered under the Pravasi Bharatiya Bima Yojana before departure.`;

const C5_V1 = `5. CONFIDENTIALITY AND DATA PRIVACY
The Agency collects the Candidate's personal information strictly for emigration clearance, visa processing, background verification and lawful employment tracking.`;

const C5_V12 = `5. PERSONAL DATA (DIGITAL PERSONAL DATA PROTECTION ACT, 2023)
The Agency processes the Candidate's personal data only for the purposes stated in the consent notice: recruitment processing, sharing with the named foreign employer, and emigration clearance. Aadhaar is not mandatory; where provided voluntarily, only the last four digits are stored. The Candidate may access, correct or erase their data, withdraw consent, or raise a grievance with the Grievance Officer at grievance@apexmanpower.in.`;

const C6_V1 = `6. DIGITAL SIGNATURE LEGAL BINDING EFFECT
The handwritten digital signature captured through this portal constitutes a legally valid and binding execution of this Agreement.`;

const C6_V11 = `6. ELECTRONIC ACCEPTANCE
The Candidate's electronic acceptance of this Agreement, together with the handwritten signature captured through this portal, is an electronic record under the Information Technology Act, 2000 and forms a valid contract under Section 10A of that Act. Where a statutory electronic signature is required, the Agency may ask the Candidate to sign through Aadhaar eSign or a Digital Signature Certificate.`;

const C7 = `7. GRIEVANCES AND WORKER WELFARE
The Candidate may raise any concern about the recruitment process, wages or working conditions with the Agency's Grievance Officer, the Protector of Emigrants, Mumbai, or the MADAD portal of the Ministry of External Affairs. Complaints are acknowledged within two working days and handled without retaliation.`;

const C8 = `8. RECORD RETENTION
Candidate records, submitted documents and signed agreement snapshots are retained for seven (7) years after the end of deployment, unless a longer period is required by law, after which they are securely erased.`;

const AGREEMENTS: ComplianceAgreement[] = [
  {
    agreementId: 'AGR-2026-V1-0', title: AGREEMENT_TITLE, mode: 'overseas', companyName: DEFAULT_SETTINGS.companyName, version: '1.0',
    content: [C1, C2, C3, C4_V1, C5_V1, C6_V1].join('\n\n'),
    effectiveDate: '2026-01-01', status: 'archived', createdAt: '2025-12-15T06:00:00.000Z',
    publishedAt: '2026-01-01T00:00:00.000Z', publishedBy: 'admin@apexmanpower.in',
  },
  {
    agreementId: 'AGR-2026-V1-1', title: AGREEMENT_TITLE, mode: 'overseas', companyName: DEFAULT_SETTINGS.companyName, version: '1.1',
    content: [C1, C2, C3, C4_V11, C5_V1, C6_V11, C7].join('\n\n'),
    effectiveDate: '2026-06-01', status: 'published', createdAt: '2026-05-20T06:00:00.000Z',
    publishedAt: '2026-06-01T00:00:00.000Z', publishedBy: 'compliance@apexmanpower.in',
  },
  {
    agreementId: 'AGR-2026-V1-2', title: AGREEMENT_TITLE, mode: 'overseas', companyName: DEFAULT_SETTINGS.companyName, version: '1.2',
    content: [C1, C2, C3, C4_V11, C5_V12, C6_V11, C7, C8].join('\n\n'),
    effectiveDate: '2027-01-01', status: 'draft', createdAt: '2026-11-15T06:00:00.000Z',
  },
];

// ---------------------------------------------------------------------------
// Generator helpers
// ---------------------------------------------------------------------------

/** Re-created at the start of every build so each reset yields identical data */
let rand: () => number = seededRandom('apex-india-sample-v2');
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];
const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const chance = (p: number) => rand() < p;
const digits = (n: number) => Array.from({ length: n }, () => int(0, 9)).join('');
const letters = (n: number, pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') => Array.from({ length: n }, () => pick(pool.split(''))).join('');

function weightedCity(): CityInfo {
  const total = CITIES.reduce((s, c) => s + c.weight, 0);
  let r = rand() * total;
  for (const c of CITIES) {
    r -= c.weight;
    if (r <= 0) return c;
  }
  return CITIES[0];
}

const DAY = 86_400_000;
const START = Date.UTC(2026, 0, 6, 4, 0);
const END = Date.UTC(2026, 10, 24, 12, 0);
const iso = (t: number) => new Date(t).toISOString();
const dateOnly = (t: number) => iso(t).slice(0, 10);
/** Office-hours timestamp (IST 09:30–18:30 ≈ UTC 04:00–13:00) on a given day */
const officeTime = (day: number) => {
  const d = new Date(day);
  d.setUTCHours(int(4, 12), int(0, 59), int(0, 59), 0);
  return d.getTime();
};

const makeAadhaar = () => {
  const first11 = String(int(2, 9)) + digits(10);
  return first11 + verhoeffCheckDigit(first11);
};

function makeAddress(city: CityInfo): IndianAddress {
  return {
    line1: `${pick(['House No.', 'H.No.', 'Door No.', 'Flat'])} ${int(1, 480)}${chance(0.3) ? '/' + int(1, 20) : ''}, ${pick(STREETS)}`,
    line2: chance(0.6) ? `Near ${pick(['Govt. School', 'Post Office', 'Bus Stand', 'Primary Health Centre', 'Panchayat Office', 'Water Tank'])}` : undefined,
    city: city.city,
    district: city.district,
    state: city.state,
    pinCode: city.pin,
  };
}
const addressText = (a: IndianAddress) =>
  [a.line1, a.line2, a.city, `${a.district} District`, `${a.state} – ${a.pinCode}`].filter(Boolean).join(', ');

function roundSalary(amount: number, currency: string) {
  if (currency === 'JPY') return Math.round(amount / 1000) * 1000;
  if (['KWD', 'OMR', 'BHD'].includes(currency)) return Math.round(amount / 5) * 5;
  return Math.round(amount / 50) * 50;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

export async function buildSeedDatabase(): Promise<MockDatabase> {
  rand = seededRandom('apex-india-sample-v2');
  const admins: StoredAdmin[] = await Promise.all(
    ADMIN_SEED.map(async ({ password, ...a }) => ({ ...a, passwordHash: await hashPassword(password) }))
  );
  const active = admins.filter((a) => a.status === 'active');
  // People who approve / reject: compliance officers mostly, admins occasionally
  const activeReviewers = [
    ...active.filter((a) => a.role === 'compliance_officer'),
    ...active.filter((a) => a.role === 'compliance_officer'),
    ...active.filter((a) => a.role === 'super_admin' || a.role === 'operations_admin'),
  ];
  const hrAdmins = active.filter((a) => a.role === 'recruitment_executive');
  const requestHandlers = active.filter((a) => a.role === 'compliance_officer' || a.role === 'recruitment_executive');

  const employees: EmployeeApplication[] = [];
  const submissions: SubmissionSnapshot[] = [];
  const history: ApprovalHistoryItem[] = [];
  const logs: AuditLogItem[] = [];
  const consents: ConsentRecord[] = [];
  const dataRequests: DataRequest[] = [];
  const grievances: Grievance[] = [];

  let logSeq = 0;
  let histSeq = 0;
  let empSeq = 100;
  const usedIds = new Set<string>();

  const log = (eventType: AuditLogItem['eventType'], affectedRecord: string, summary: string, actor: string, t: number, metadata: Record<string, any> = {}) =>
    logs.push({ logId: `LOG-${String(++logSeq).padStart(5, '0')}`, actor, eventType, affectedRecord, timestamp: iso(t), summary, metadata });
  const hist = (item: Omit<ApprovalHistoryItem, 'historyId'>) =>
    history.push({ historyId: `HIST-${String(++histSeq).padStart(5, '0')}`, ...item });

  // Agreement lifecycle + staff events
  log('COMPLIANCE_VERSION_PUBLISHED', 'AGR-2026-V1-0', 'Published compliance agreement version 1.0', 'admin@apexmanpower.in', Date.UTC(2026, 0, 1));
  log('SETTINGS_UPDATED', 'settings/company', 'Agency profile, RA licence and GSTIN recorded', 'admin@apexmanpower.in', Date.UTC(2026, 0, 2, 5));
  log('COMPLIANCE_DRAFT_CREATED', 'AGR-2026-V1-1', 'Created draft agreement version 1.1 (service-charge cap, PBBY, grievance clause, corrected e-signature clause)', 'compliance@apexmanpower.in', Date.UTC(2026, 4, 20, 6));
  log('COMPLIANCE_VERSION_PUBLISHED', 'AGR-2026-V1-1', 'Published compliance agreement version 1.1; version 1.0 archived', 'compliance@apexmanpower.in', Date.UTC(2026, 5, 1));
  log('COMPLIANCE_DRAFT_CREATED', 'AGR-2026-V1-2', 'Created draft agreement version 1.2 (DPDP Act clause and record retention)', 'compliance@apexmanpower.in', Date.UTC(2026, 10, 15, 6));
  log('SETTINGS_UPDATED', 'admins/adm-006', 'Admin user rohit.bansal@apexmanpower.in suspended by admin@apexmanpower.in', 'admin@apexmanpower.in', Date.UTC(2026, 8, 3, 7));

  // Spread submissions over the year, a little denser in recent months
  const times = Array.from({ length: CANDIDATE_COUNT }, () => {
    const u = Math.pow(rand(), 0.8);
    return officeTime(START + u * (END - START));
  }).sort((a, b) => a - b);

  for (let i = 0; i < CANDIDATE_COUNT; i++) {
    const submittedT = times[i];
    const city = weightedCity();
    const job: JobInfo = pick(JOBS);
    const names = NAMES[city.region];

    // ---- Person ----
    const transgender = i % 211 === 97;
    const female = !transgender && chance(job.femaleShare);
    const gender: EmployeeApplication['gender'] = transgender ? 'Transgender' : female ? 'Female' : 'Male';
    const firstName = pick(female ? names.female : names.male);
    let surname = pick(names.surnames);
    if (city.region === 'punjab') surname = female ? (chance(0.6) ? 'Kaur' : surname) : chance(0.5) ? 'Singh' : surname;
    const fullName = `${firstName} ${surname}`;
    const familySurname = surname === 'Kaur' ? 'Singh' : surname;

    const age = job.tier === 3 ? int(23, 40) : int(21, 45);
    const dobT = submittedT - age * 365.25 * DAY - int(0, 360) * DAY;
    const married = age > 26 && chance(0.6);
    const fatherName = `${pick(NAMES[city.region].male)} ${familySurname}`;
    const spouseName = female ? `${pick(NAMES[city.region].male)} ${familySurname}` : `${pick(NAMES[city.region].female)} ${surname === 'Singh' ? 'Kaur' : surname}`;

    // ---- Job & destination ----
    const qualification = pick(job.qualifications);
    const ecrStatus = qualification === '8th pass' ? 'ECR' : 'ECNR';
    const destCountry = pick(job.destinations);
    const dest: Destination | undefined = DESTINATIONS.find((d) => d.country === destCountry);
    if (!dest) throw new Error(`Sample data: no destination entry for "${destCountry}"`);
    const [lo, hi] = dest.salary[job.tier];
    const salary = roundSalary(lo + rand() * (hi - lo), dest.currency);

    // ---- Identity ----
    let appId: string;
    do appId = `APP-2026-${int(10000, 99999)}`;
    while (usedIds.has(appId));
    usedIds.add(appId);

    const passportNo = pick('JKLMNPRSTUVWZ'.split('')) + int(1, 9) + digits(6);
    const issueT = submittedT - int(60, 9 * 365) * DAY;
    let expiryT = issueT + 10 * 365.25 * DAY - DAY;
    const pan = `${letters(3)}P${familySurname[0].toUpperCase().replace(/[^A-Z]/, 'X')}${digits(4)}${letters(1)}`;
    const aadhaarGiven = chance(0.72);
    const mobile10 = String(int(6, 9)) + digits(9);
    const emailUser = `${firstName}.${surname}`.toLowerCase().replace(/[^a-z.]/g, '');
    const email = `${emailUser}${int(1, 99)}@example.com`;

    const present = makeAddress(city);
    const sameAddress = chance(0.7);
    const permCity = sameAddress ? city : CITIES.find((c) => c.state === city.state && c.city !== city.city) ?? city;
    const permanent = sameAddress ? present : makeAddress(permCity);

    const bank = pick(BANKS);
    const accountNo = digits(int(11, 14));
    const experienceYears = chance(0.12) ? 0 : Math.max(0, Math.min(age - 20, int(1, 15)));
    const osr = rand();
    const currentStatus: CurrentStatus =
      experienceYears === 0 ? (age < 24 && chance(0.4) ? 'Student' : 'Fresher')
      : osr < 0.55 ? 'Employed' : osr < 0.85 ? 'Between jobs' : 'Self-employed';

    // ---- Documents (lightweight SVG samples) ----
    const docAt = iso(submittedT - int(10, 40) * 60_000);
    const slug = firstName.toLowerCase().replace(/[^a-z]/g, '');
    const documents: UploadedDocument[] = [];
    // Sample documents keep only metadata; the preview is drawn on demand (mock/sampleDocs.ts)
    const addDoc = (reqId: string, file: string) =>
      documents.push({
        id: `DOC-${appId.slice(-5)}-${reqId.replace('doc-', '').toUpperCase()}`,
        name: file, type: reqLabel(reqId), fileSize: int(180, 1900) * 1024,
        storagePath: `sample/${appId}/${file}`, uploadedAt: docAt,
      });
    addDoc('doc-passport', `${slug}_passport.svg`);
    addDoc('doc-photo', `${slug}_photo.svg`);
    if (chance(0.9)) addDoc('doc-education', `${slug}_certificate.svg`);
    if (job.sector === 'Healthcare' || chance(0.5)) addDoc('doc-medical', `${slug}_medical.svg`);
    if (chance(0.55)) addDoc('doc-pan', `${slug}_pan.svg`);
    if (chance(0.45)) addDoc('doc-bank', `${slug}_passbook.svg`);

    // ---- Flow ----
    const daysAgo = (END - submittedT) / DAY;
    const r = rand();
    type FlowKind = 'pending' | 'approved' | 'rejected' | 'correction' | 'resubmitted' | 'edited-approved';
    const flow: FlowKind =
      daysAgo < 12
        ? r < 0.75 ? 'pending' : r < 0.9 ? 'correction' : r < 0.95 ? 'resubmitted' : 'rejected'
        : r < 0.6 ? 'approved' : r < 0.73 ? 'rejected' : r < 0.8 ? 'correction' : r < 0.86 ? 'resubmitted' : r < 0.94 ? 'edited-approved' : 'pending';

    const rejectionReason = flow === 'rejected' ? pick(REJECTION_REASONS) : undefined;
    if (rejectionReason?.startsWith('Passport expires')) expiryT = submittedT + int(60, 170) * DAY;

    const agreement = submittedT < Date.UTC(2026, 5, 1) ? AGREEMENTS[0] : AGREEMENTS[1];
    const consentId = `CNS-${appId.slice(-5)}`;
    const subId = `SUB-${appId.slice(-5)}-1`;

    const record: EmployeeApplication = {
      applicationId: appId,
      track: 'overseas',
      fullName, dob: dateOnly(dobT), gender, nationality: 'Indian', idOrPassportNumber: passportNo,
      mobileNumber: formatIndianMobile(mobile10), email,
      presentAddress: addressText(present), permanentAddress: addressText(permanent),
      jobTitle: job.title, department: job.sector,
      recruitmentReference: `DL-${dest.currency}-2026-${int(100, 999)}`,
      employeeId: '',
      documents,
      status: 'Pending Review',
      latestSubmissionId: subId,
      acceptedAgreementVersion: agreement.version,
      submittedAt: iso(submittedT),
      updatedAt: iso(submittedT),
      india: {
        fatherOrSpouseName: married ? spouseName : fatherName,
        maritalStatus: married ? 'Married' : 'Unmarried',
        pan,
        aadhaarMasked: aadhaarGiven ? maskAadhaar(makeAadhaar()) : undefined,
        identityVerifiedVia: aadhaarGiven ? (chance(0.6) ? 'DigiLocker' : 'Aadhaar offline XML') : 'Physical documents',
        voterId: chance(0.6) ? `${letters(3)}${digits(7)}` : undefined,
        passport: { fileNumber: `${city.rpoCode}${digits(13)}`, placeOfIssue: city.rpo, issueDate: dateOnly(issueT), expiryDate: dateOnly(expiryT), ecrStatus },
        presentAddressParts: present,
        permanentAddressParts: permanent,
        emergencyContact: married
          ? { name: spouseName, relation: female ? 'Husband' : 'Wife', mobile: formatIndianMobile(String(int(6, 9)) + digits(9)) }
          : { name: fatherName, relation: 'Father', mobile: formatIndianMobile(String(int(6, 9)) + digits(9)) },
        qualification,
        experienceYears,
        destinationCountry: dest.country,
        foreignEmployer: pick(dest.employers),
        offeredSalary: { amount: salary, currency: dest.currency },
        uan: chance(0.4) ? `10${digits(10)}` : undefined,
        esicIpNumber: chance(0.12) ? digits(10) : undefined,
        bank: { accountHolder: fullName, accountMasked: maskTail(accountNo), ifsc: `${bank.code}0${digits(6)}`, bankName: bank.name },
        nominee: married
          ? { name: spouseName, relation: female ? 'Husband' : 'Wife', sharePercent: 100 }
          : { name: fatherName, relation: 'Father', sharePercent: 100 },
        overseas: {},
        occupationCategory: SECTOR_TO_CATEGORY[job.sector] ?? 'Skilled Trades & Construction',
        currentStatus,
        consentId,
        retainUntil: dateOnly(submittedT + 7 * 365.25 * DAY),
      },
    };

    // ---- Consent (DPDP) ----
    consents.push({
      consentId, applicationId: appId, noticeVersion: 'DPDP-NOTICE-1.0',
      noticeLanguage: city.language !== 'English' && chance(0.55) ? city.language : 'English',
      purposes: ['Recruitment processing', `Sharing with the named employer in ${dest.country}`, 'Emigration clearance and visa processing'],
      givenAt: iso(submittedT - 20 * 60_000), channel: chance(0.85) ? 'Web portal' : 'Branch office',
    });

    // ---- Initial submission ----
    const snapshotOf = (e: EmployeeApplication) => {
      const { documents: docs, ...rest } = structuredClone(e);
      // Snapshots keep document metadata; the files themselves live on the application
      return { ...rest, documents: docs.map(({ dataUrl: _u, ...meta }) => meta) };
    };
    submissions.push({
      submissionId: subId, applicationId: appId, fieldSnapshot: snapshotOf(record),
      acceptedAgreementId: agreement.agreementId, acceptedAgreementVersion: agreement.version, acceptedAgreementTitle: agreement.title,
      agreementTermsChecked: true, acceptanceTimestamp: iso(submittedT - 2 * 60_000),
      signatureDataUrl: makeSignatureSvg(fullName), signatureStoragePath: `local/${appId}/${subId}/signature.svg`,
      submissionTimestamp: iso(submittedT),
    });
    hist({ applicationId: appId, actionType: 'submitted', timestamp: iso(submittedT), reason: 'Initial employee registration and digital signature submitted.' });
    log('EMPLOYEE_SUBMITTED', appId, `New application submitted by ${fullName} for position ${job.title} (${dest.country})`, email, submittedT);
    log('COMPLIANCE_ACCEPTED', agreement.agreementId, `Agreement v${agreement.version} accepted for application ${appId}`, email, submittedT);
    log('SIGNATURE_SUBMITTED', subId, `Digital handwritten signature captured for application ${appId} (Agreement v${agreement.version})`, email, submittedT);

    // ---- Review outcome ----
    const reviewer = pick(activeReviewers);
    const reviewT = Math.min(officeTime(submittedT + int(1, 6) * DAY), END - DAY / 4);

    const approve = (t: number, by = reviewer) => {
      const serviceChargeInr = Math.min(Math.floor((salary * dest.inrRate * 45) / 30 / 500) * 500, 30000);
      Object.assign(record, {
        status: 'Approved', employeeId: `EMP-26-${String(++empSeq).padStart(4, '0')}`,
        approvedAt: iso(t), approvedBy: by.email, reviewedAt: iso(t), reviewedBy: by.uid, updatedAt: iso(t),
      });
      const needsClearance = ecrStatus === 'ECR' && dest.ecrCountry;
      record.india!.overseas = {
        eMigrateReference: `EMG${new Date(t).getUTCFullYear()}${digits(8)}`,
        emigrationClearanceNo: needsClearance ? `EC/MUM/${digits(6)}/2026` : undefined,
        pbbyPolicyNo: needsClearance ? `PBBY-${pick(['NIA', 'ORI', 'TAG', 'LIC'])}-${digits(9)}` : undefined,
        serviceCharge: { amountInr: serviceChargeInr, gstInr: Math.round(serviceChargeInr * 0.18), receiptNo: `RCPT-2026-${String(empSeq).padStart(5, '0')}`, paidAt: iso(t + int(1, 5) * DAY) },
        visaNumber: chance(0.7) ? `${digits(3)}/${digits(4)}/${digits(7)}` : undefined,
        expectedDeploymentDate: dateOnly(t + int(20, 60) * DAY),
      };
      hist({ applicationId: appId, actionType: 'approved', adminUid: by.uid, adminEmail: by.email, timestamp: iso(t), reason: 'Documents verified; approved for overseas deployment.' });
      log('APPLICATION_APPROVED', appId, `Application approved by ${by.email}`, by.email, t);
    };

    if (flow === 'approved') approve(reviewT);

    if (flow === 'rejected') {
      Object.assign(record, { status: 'Rejected', rejectionReason, reviewedAt: iso(reviewT), reviewedBy: reviewer.uid, updatedAt: iso(reviewT) });
      hist({ applicationId: appId, actionType: 'rejected', adminUid: reviewer.uid, adminEmail: reviewer.email, timestamp: iso(reviewT), reason: rejectionReason });
      log('APPLICATION_REJECTED', appId, `Application rejected by ${reviewer.email}. Reason: ${rejectionReason}`, reviewer.email, reviewT);
    }

    if (flow === 'correction' || flow === 'resubmitted') {
      const notes = pick(CORRECTION_NOTES);
      Object.assign(record, { status: 'Correction Requested', correctionNotes: notes, reviewedAt: iso(reviewT), reviewedBy: reviewer.uid, updatedAt: iso(reviewT) });
      hist({ applicationId: appId, actionType: 'correction_requested', adminUid: reviewer.uid, adminEmail: reviewer.email, timestamp: iso(reviewT), reason: notes });
      log('CORRECTION_REQUESTED', appId, `Correction requested by ${reviewer.email}: "${notes}"`, reviewer.email, reviewT);

      if (flow === 'resubmitted') {
        const reT = Math.min(officeTime(reviewT + int(1, 4) * DAY), END - DAY / 8);
        const sub2 = `SUB-${appId.slice(-5)}-2`;
        if (notes.includes('mobile')) record.mobileNumber = formatIndianMobile(String(int(6, 9)) + digits(9));
        if (notes.includes('permanent address')) record.permanentAddress = `${record.permanentAddress} (Post Office: ${permCity.city} H.O.)`;
        Object.assign(record, { status: 'Pending Review', latestSubmissionId: sub2, updatedAt: iso(reT) });
        submissions.push({
          submissionId: sub2, applicationId: appId, fieldSnapshot: snapshotOf(record),
          acceptedAgreementId: agreement.agreementId, acceptedAgreementVersion: agreement.version, acceptedAgreementTitle: agreement.title,
          agreementTermsChecked: true, acceptanceTimestamp: iso(reT - 60_000),
          signatureDataUrl: makeSignatureSvg(fullName + ' renewed'), signatureStoragePath: `local/${appId}/${sub2}/signature.svg`,
          submissionTimestamp: iso(reT),
        });
        hist({ applicationId: appId, actionType: 'resubmitted', timestamp: iso(reT), reason: 'Candidate submitted corrected fields and renewed compliance verification.' });
        log('EMPLOYEE_SUBMITTED', appId, 'Corrected application resubmitted by candidate', email, reT);
      }
    }

    if (flow === 'edited-approved') {
      const editor = pick(hrAdmins);
      const editT = reviewT;
      const field = pick(['mobileNumber', 'jobTitle', 'recruitmentReference'] as const);
      const from = record[field] as string;
      const to = field === 'mobileNumber' ? formatIndianMobile(String(int(6, 9)) + digits(9)) : field === 'jobTitle' ? `Senior ${job.title}` : `DL-${dest.currency}-2026-${int(100, 999)}`;
      (record as any)[field] = to;
      const reason = field === 'mobileNumber'
        ? 'Candidate confirmed a new mobile number by phone.'
        : field === 'jobTitle' ? 'Employer upgraded the position after the trade test.' : 'Employer issued a revised demand letter.';
      hist({ applicationId: appId, actionType: 'edited', adminUid: editor.uid, adminEmail: editor.email, timestamp: iso(editT), reason, changes: { [field]: { from, to } } });
      log('EMPLOYEE_EDITED', appId, `Employee information edited by ${editor.email}. Modified fields: ${field}`, editor.email, editT, { changes: { [field]: { from, to } } });
      approve(officeTime(editT + int(1, 3) * DAY));
    }

    // ---- Data-rights requests & grievances for a share of candidates ----
    if (chance(0.07)) {
      const type = pick(['Access', 'Access', 'Correction', 'Correction', 'Erasure', 'Nomination'] as const);
      const raisedT = officeTime(submittedT + int(2, 40) * DAY);
      if (raisedT < END) {
        const closed = END - raisedT > 20 * DAY || chance(0.4);
        const handler = pick(requestHandlers);
        dataRequests.push({
          requestId: `DRQ-${String(dataRequests.length + 1).padStart(4, '0')}`, applicationId: appId, type,
          details:
            type === 'Access' ? 'Requested a copy of all personal data held and the list of parties it was shared with.'
            : type === 'Correction' ? 'Asked to correct the spelling of father’s name to match the passport.'
            : type === 'Erasure' ? 'Withdrew from the recruitment process and asked for personal data to be erased.'
            : 'Nominated a family member to exercise data rights in case of death or incapacity.',
          status: closed ? 'Closed' : chance(0.5) ? 'In progress' : 'Open',
          raisedAt: iso(raisedT), dueBy: dateOnly(raisedT + 30 * DAY),
          resolvedAt: closed ? iso(Math.min(raisedT + int(2, 20) * DAY, END)) : undefined,
          handledBy: closed ? handler.email : undefined,
          assignedTo: handler.email,
        });
        if (type === 'Erasure' && closed) {
          consents[consents.length - 1].withdrawnAt = iso(raisedT);
        }
      }
    }

    if (chance(0.05)) {
      const raisedT = officeTime(submittedT + int(3, 60) * DAY);
      if (raisedT < END) {
        const category = pick(GRIEVANCE_CATEGORIES);
        const resolved = END - raisedT > 15 * DAY;
        const handler = pick(requestHandlers);
        grievances.push({
          grievanceId: `GRV-${String(grievances.length + 1).padStart(4, '0')}`, applicationId: appId, category,
          description: `Candidate raised a concern: ${category.toLowerCase()}.`,
          channel: pick(['Portal', 'Portal', 'Phone', 'Email', 'MADAD'] as const),
          status: resolved ? 'Resolved' : chance(0.6) ? 'Acknowledged' : 'Open',
          raisedAt: iso(raisedT),
          acknowledgedAt: iso(raisedT + int(2, 40) * 3_600_000),
          resolvedAt: resolved ? iso(raisedT + int(3, 14) * DAY) : undefined,
          resolution: resolved
            ? category.startsWith('Service charge') ? 'GST receipt reissued; amount confirmed within the Emigration Rules limit.'
            : category.startsWith('Return') ? 'Original certificates returned by registered post.'
            : 'Explained status and timeline; candidate confirmed the issue is settled.'
            : undefined,
          handledBy: resolved ? handler.email : undefined,
          assignedTo: handler.email,
        });
      }
    }

    employees.push(record);
  }

  // India-hiring employees (business mode "domestic")
  log('COMPLIANCE_VERSION_PUBLISHED', 'AGR-IN-2026-V1-0', 'Published appointment terms version 1.0 (India hiring)', 'admin@apexmanpower.in', Date.UTC(2026, 0, 1, 1));
  log('COMPLIANCE_DRAFT_CREATED', 'AGR-IN-2026-V1-1', 'Created draft appointment terms version 1.1 (hybrid work clause)', 'compliance@apexmanpower.in', Date.UTC(2026, 10, 10, 6));
  generateDomestic({
    rand, pick, int, chance, digits, letters: (n: number) => letters(n), officeTime, iso, dateOnly,
    start: START, end: END, usedIds,
    deciders: activeReviewers, editors: hrAdmins,
    employees, submissions, consents, hist, log,
  });

  // Staff sign-ins
  for (const a of admins.filter((x) => x.status === 'active')) {
    for (let k = 0; k < 6; k++) {
      const t = officeTime(END - int(0, 120) * DAY);
      log('ADMIN_LOGIN', a.uid, `Signed in (${a.email})`, a.email, t);
    }
    a.lastLoginAt = iso(officeTime(END - int(0, 3) * DAY));
  }

  const newest = <T extends { timestamp: string }>(xs: T[]) => xs.sort((x, y) => y.timestamp.localeCompare(x.timestamp));

  return {
    schemaVersion: SCHEMA_VERSION,
    seededAt: new Date().toISOString(),
    settings: structuredClone(DEFAULT_SETTINGS),
    admins,
    compliance: structuredClone([...AGREEMENTS, ...DOMESTIC_AGREEMENTS]),
    employees: employees.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    submissions,
    approvalHistory: newest(history),
    auditLogs: newest(logs),
    consents,
    dataRequests,
    grievances,
  };
}
