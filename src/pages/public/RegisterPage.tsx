import React, { useState, useEffect } from 'react';
import { BackButton } from '../../components/ui/BackButton';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  Briefcase,
  FileText,
  FileCheck2,
  PenTool,
  ArrowRight,
  ArrowLeft,
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  Globe,
  MapPin,
  Mail,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import {
  getActiveComplianceAgreement,
  submitNewEmployeeApplication,
} from '../../services/db';
import type {
  ComplianceAgreement,
  UploadedDocument,
  EmployeeApplication,
  IndiaProfile,
  IndianAddress,
} from '../../types';
import { SignatureCanvas } from '../../components/signature/SignaturePad';
import { Field, SubHeading, inputClass } from '../../components/ui/FormFields';
import { BANKS, DESTINATIONS, JOBS, NOTICE_LANGUAGES } from '../../data/india-data';
import { OCCUPATIONS, SECTOR_TO_CATEGORY } from '../../data/occupations';
import {
  ALL_STATES_AND_UTS,
  formatIndianMobile,
  isValidAadhaar,
  isValidEsicIp,
  isValidIfsc,
  isValidIndianMobile,
  isValidIndianPassport,
  isValidPan,
  isValidPinCode,
  isValidUan,
  isValidVoterId,
  maskAadhaar,
  maskTail,
} from '../../lib/india';

type AddressForm = { line1: string; line2: string; city: string; district: string; state: string; pinCode: string };

const EMPTY_ADDRESS: AddressForm = { line1: '', line2: '', city: '', district: '', state: '', pinCode: '' };

interface FormDataState {
  // Personal
  fullName: string;
  fatherOrSpouseName: string;
  maritalStatus: 'Unmarried' | 'Married' | 'Widowed' | 'Divorced';
  dob: string;
  gender: 'Male' | 'Female' | 'Transgender' | 'Other' | 'Prefer not to say';
  nationality: string;

  // Passport & Indian ID numbers
  idOrPassportNumber: string;
  passportFileNumber: string;
  passportPlaceOfIssue: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  ecrStatus: 'ECR' | 'ECNR' | '';
  pan: string;
  /** Raw Aadhaar is never stored: it is checked, then reduced to this masked form */
  aadhaarMasked: string;
  voterId: string;

  // Contact
  mobileNumber: string;
  email: string;
  present: AddressForm;
  permanent: AddressForm;
  sameAddress: boolean;
  emergencyName: string;
  emergencyRelation: string;
  emergencyMobile: string;

  // Employment
  employeeId: string;
  jobTitle: string;
  department: string;
  qualification: string;
  experienceYears: string;
  currentStatus: '' | 'Student' | 'Fresher' | 'Employed' | 'Self-employed' | 'Between jobs';
  destinationCountry: string;
  recruitmentReference: string;

  // India hiring (domestic mode): joining details
  workCity: string;
  workState: string;
  employmentType: 'Permanent' | 'Fixed-term' | 'Contract' | 'Intern' | 'Apprentice';
  dateOfJoining: string;
  annualCtc: string;
  reportingManager: string;
  prevEmployerName: string;
  prevDesignation: string;
  prevRelievingDate: string;
  taxRegime: 'New' | 'Old';
  pfMemberEarlier: '' | 'yes' | 'no';

  // Statutory & bank
  uan: string;
  esicIpNumber: string;
  bankAccountHolder: string;
  /** Kept only in memory (never in the saved draft); masked on submit */
  bankAccountNumber: string;
  bankIfsc: string;
  nomineeName: string;
  nomineeRelation: string;

  // Documents
  documents: UploadedDocument[];

  // Compliance & consent
  termsAccepted: boolean;
  dataConsent: boolean;
  noticeLanguage: string;
  truthDeclaration: boolean;

  // Signature
  signatureDataUrl: string;
}

const INITIAL_FORM: FormDataState = {
  fullName: '',
  fatherOrSpouseName: '',
  maritalStatus: 'Unmarried',
  dob: '',
  gender: 'Male',
  nationality: 'Indian',
  idOrPassportNumber: '',
  passportFileNumber: '',
  passportPlaceOfIssue: '',
  passportIssueDate: '',
  passportExpiryDate: '',
  ecrStatus: '',
  pan: '',
  aadhaarMasked: '',
  voterId: '',
  mobileNumber: '',
  email: '',
  present: { ...EMPTY_ADDRESS },
  permanent: { ...EMPTY_ADDRESS },
  sameAddress: false,
  emergencyName: '',
  emergencyRelation: '',
  emergencyMobile: '',
  employeeId: '',
  jobTitle: '',
  department: '',
  qualification: '',
  experienceYears: '',
  currentStatus: '',
  destinationCountry: '',
  recruitmentReference: '',
  workCity: '',
  workState: '',
  employmentType: 'Permanent',
  dateOfJoining: '',
  annualCtc: '',
  reportingManager: '',
  prevEmployerName: '',
  prevDesignation: '',
  prevRelievingDate: '',
  taxRegime: 'New',
  pfMemberEarlier: '',
  uan: '',
  esicIpNumber: '',
  bankAccountHolder: '',
  bankAccountNumber: '',
  bankIfsc: '',
  nomineeName: '',
  nomineeRelation: '',
  documents: [],
  termsAccepted: false,
  dataConsent: false,
  noticeLanguage: 'English',
  truthDeclaration: false,
  signatureDataUrl: '',
};

/** Fields that must never be written to browser storage */
const UNSAVED_FIELDS: (keyof FormDataState)[] = ['bankAccountNumber'];
const DRAFT_KEY = 'apex_emp_registration_draft';

const SECTORS = Array.from(new Set(JOBS.map((j) => j.sector)));
const QUALIFICATIONS = Array.from(
  new Set([
    '8th pass',
    '10th pass (SSC)',
    '12th pass (HSC)',
    ...JOBS.flatMap((j) => j.qualifications),
    'Graduate (B.A. / B.Com / B.Sc.)',
    'Postgraduate',
  ])
);
const ECR_COUNTRIES = new Set(DESTINATIONS.filter((d) => d.ecrCountry).map((d) => d.country));
const RELATIONS = ['Father', 'Mother', 'Husband', 'Wife', 'Brother', 'Sister', 'Son', 'Daughter', 'Other'];

const STEPS = [
  { id: 1, title: 'Personal', subtitle: 'Identity & Passport', icon: User },
  { id: 2, title: 'Contact', subtitle: 'Phone & Addresses', icon: Phone },
  { id: 3, title: 'Employment', subtitle: 'Role, Bank & Nominee', icon: Briefcase },
  { id: 4, title: 'Documents', subtitle: 'Supporting Files', icon: FileText },
  { id: 5, title: 'Compliance', subtitle: 'Terms & Consent', icon: FileCheck2 },
  { id: 6, title: 'Signature', subtitle: 'Digital Execution', icon: PenTool },
];

/** Occupation group for a job title (exact catalogue match first, then the sector) */
const occupationGroupFor = (title: string, sector: string): string | undefined => {
  const t = title.trim().toLowerCase();
  const sec = sector.trim();
  const overseasJob = JOBS.find((j) => j.title.toLowerCase() === t);
  return (
    OCCUPATIONS.find((o) => o.title.toLowerCase() === t)?.category ??
    (overseasJob ? SECTOR_TO_CATEGORY[overseasJob.sector] : undefined) ??
    SECTOR_TO_CATEGORY[sec] ??
    OCCUPATIONS.find((o) => o.category.toLowerCase() === sec.toLowerCase())?.category
  );
};

/** Whole years between a date and today */
const ageFrom = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
};

const addressToText = (a: AddressForm) =>
  [a.line1, a.line2, a.city, a.district && `${a.district} District`, a.state && `${a.state} – ${a.pinCode}`]
    .filter(Boolean)
    .join(', ');

/** "9820055431" / "+91 98200 55431" → "+91 98200 55431" */
const normaliseIndianMobile = (v: string) => {
  const d = v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  return d.length === 10 ? formatIndianMobile(d) : v.trim();
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useSettings();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormDataState>(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge so drafts saved by an older form version still get every field
        return {
          ...INITIAL_FORM,
          ...parsed,
          present: { ...EMPTY_ADDRESS, ...(parsed.present || {}) },
          permanent: { ...EMPTY_ADDRESS, ...(parsed.permanent || {}) },
        };
      }
    } catch {
      /* ignore unreadable drafts */
    }
    return INITIAL_FORM;
  });
  /** Full Aadhaar typed by the candidate: memory only, never saved */
  const [aadhaarInput, setAadhaarInput] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [agreement, setAgreement] = useState<ComplianceAgreement | null>(null);
  const [isLoadingAgreement, setIsLoadingAgreement] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isIndian = formData.nationality.trim().toLowerCase() === 'indian';
  /** Company / startup hiring in India (vs. overseas recruitment agency) */
  const isDomestic = settings.businessMode === 'domestic';

  // Preserve form progress between steps (sensitive numbers excluded)
  useEffect(() => {
    try {
      const draft: Partial<FormDataState> = { ...formData };
      UNSAVED_FIELDS.forEach((k) => delete draft[k]);
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* storage full or blocked: the form still works, progress just isn't kept */
    }
  }, [formData]);

  // Load the currently published compliance agreement
  useEffect(() => {
    async function loadAgreement() {
      setIsLoadingAgreement(true);
      try {
        const ag = await getActiveComplianceAgreement();
        setAgreement(ag);
      } catch (e) {
        console.error('Failed to load compliance agreement:', e);
      } finally {
        setIsLoadingAgreement(false);
      }
    }
    loadAgreement();
  }, []);

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  /** Set one top-level field */
  const setField = <K extends keyof FormDataState>(key: K, value: FormDataState[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    clearError(key as string);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const upper = ['idOrPassportNumber', 'pan', 'voterId', 'bankIfsc', 'passportFileNumber'].includes(name);
    setField(name as keyof FormDataState, (upper ? value.toUpperCase() : value) as any);
  };

  /** Set one part of the present or permanent address */
  const setAddress = (which: 'present' | 'permanent', part: keyof AddressForm, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [which]: { ...prev[which], [part]: value } };
      if (which === 'present' && prev.sameAddress) updated.permanent = { ...updated.present };
      return updated;
    });
    clearError(`${which}.${part}`);
  };

  const handleSameAddressToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setFormData((prev) => ({
      ...prev,
      sameAddress: checked,
      permanent: checked ? { ...prev.present } : prev.permanent,
    }));
  };

  // Document upload handler (convert to data URL for storage and preview)
  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    docType: string,
    maxSizeMB: number,
    allowedFormats: string[]
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > maxSizeMB * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, [docType]: `File exceeds maximum allowed size of ${maxSizeMB}MB.` }));
      return;
    }
    if (allowedFormats.length > 0 && !allowedFormats.includes(file.type)) {
      setErrors((prev) => ({ ...prev, [docType]: 'Invalid file format. Please upload PDF, JPEG, or PNG.' }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const newDoc: UploadedDocument = {
        id: `DOC-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: file.name,
        type: docType,
        fileSize: file.size,
        dataUrl,
        uploadedAt: new Date().toISOString(),
      };
      setFormData((prev) => ({
        ...prev,
        documents: [...prev.documents.filter((d) => d.type !== docType), newDoc],
      }));
      clearError(docType);
    };
    reader.readAsDataURL(file);
  };

  const removeDocument = (docType: string) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.type !== docType),
    }));
  };

  const validateAddress = (which: 'present' | 'permanent', a: AddressForm, out: Record<string, string>) => {
    if (!a.line1.trim()) out[`${which}.line1`] = 'House number and street are required.';
    if (!a.city.trim()) out[`${which}.city`] = 'City, town or village is required.';
    if (!a.district.trim()) out[`${which}.district`] = 'District is required.';
    if (!a.state) out[`${which}.state`] = 'Please select a state or union territory.';
    if (!isValidPinCode(a.pinCode)) out[`${which}.pinCode`] = 'PIN code must be 6 digits and cannot start with 0.';
  };

  // Step validation
  const validateStep = (stepNumber: number): boolean => {
    const e: Record<string, string> = {};
    const f = formData;

    if (stepNumber === 1) {
      if (f.fullName.trim().length < 2) e.fullName = 'Full name as in passport is required.';
      if (f.fatherOrSpouseName.trim().length < 2) e.fatherOrSpouseName = "Father's or spouse's name is required.";
      if (!f.dob) e.dob = 'Date of birth is required.';
      else if (ageFrom(f.dob) < 18) e.dob = 'You must be at least 18 years old for overseas employment.';
      else if (ageFrom(f.dob) > 65) e.dob = 'Please check the date of birth.';
      if (!f.nationality.trim()) e.nationality = 'Nationality is required.';

      // Passport: required for overseas recruitment, optional for India hiring
      const passportGiven = !!f.idOrPassportNumber.trim();
      if (!isDomestic || passportGiven) {
        if (!passportGiven) e.idOrPassportNumber = 'Passport number is required.';
        else if (isIndian && !isValidIndianPassport(f.idOrPassportNumber))
          e.idOrPassportNumber = 'Indian passport numbers are 1 letter followed by 7 digits, e.g. Z5521846.';
        if (!f.passportPlaceOfIssue.trim()) e.passportPlaceOfIssue = 'Place of issue is required.';
        if (!f.passportIssueDate) e.passportIssueDate = 'Date of issue is required.';
        if (!f.passportExpiryDate) e.passportExpiryDate = 'Date of expiry is required.';
        else {
          const monthsLeft = (new Date(f.passportExpiryDate).getTime() - Date.now()) / (30.44 * 86_400_000);
          if (!isDomestic && monthsLeft < 6) e.passportExpiryDate = 'Your passport must be valid for at least 6 more months. Please renew it first.';
          else if (isDomestic && monthsLeft < 0) e.passportExpiryDate = 'This passport has expired. Leave the passport fields empty if you do not have a valid one.';
          else if (f.passportIssueDate && f.passportExpiryDate <= f.passportIssueDate)
            e.passportExpiryDate = 'Expiry date must be after the date of issue.';
        }
        if (!isDomestic && isIndian && !f.ecrStatus) e.ecrStatus = 'Please select ECR or ECNR as printed in your passport.';
      }
      if (isDomestic && !f.pan) e.pan = 'PAN is required for salary and income-tax deductions.';

      if (f.pan && !isValidPan(f.pan)) e.pan = 'PAN is 10 characters: 5 letters, 4 digits, 1 letter (e.g. ABCPV1234K). Please check your PAN card.';
      else if (f.pan && f.pan[3] !== 'P') e.pan = 'The 4th letter of an individual’s PAN is "P". Please check your PAN.';
      if (aadhaarInput.trim() && !isValidAadhaar(aadhaarInput))
        e.aadhaar = 'This Aadhaar number is not valid. Please check the 12 digits.';
      if (f.voterId && !isValidVoterId(f.voterId)) e.voterId = 'Voter ID (EPIC) is 3 letters followed by 7 digits.';
    }

    if (stepNumber === 2) {
      if (isIndian ? !isValidIndianMobile(f.mobileNumber) : f.mobileNumber.replace(/\D/g, '').length < 7)
        e.mobileNumber = isIndian
          ? 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.'
          : 'A valid mobile number is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'A valid email address is required.';
      validateAddress('present', f.present, e);
      if (!f.sameAddress) validateAddress('permanent', f.permanent, e);
      if (f.emergencyName.trim().length < 2) e.emergencyName = 'Emergency contact name is required.';
      if (!f.emergencyRelation) e.emergencyRelation = 'Please select the relationship.';
      if (!isValidIndianMobile(f.emergencyMobile)) e.emergencyMobile = 'Enter a 10-digit Indian mobile number.';
    }

    if (stepNumber === 3) {
      if (!f.jobTitle.trim()) e.jobTitle = 'Position applied for is required.';
      if (!f.department.trim()) e.department = 'Sector is required.';
      if (!f.qualification) e.qualification = 'Please select your highest qualification.';
      if (!f.currentStatus) e.currentStatus = 'Please tell us what you are doing now.';
      const years = Number(f.experienceYears);
      if (f.experienceYears === '' || Number.isNaN(years) || years < 0 || years > 45)
        e.experienceYears = 'Enter your years of experience (0–45).';
      if (!isDomestic && !f.destinationCountry) e.destinationCountry = 'Please select the destination country.';
      if (isDomestic) {
        if (!f.workCity.trim()) e.workCity = 'Work location is required.';
        if (!f.workState) e.workState = 'Please select the state.';
        if (!f.dateOfJoining) e.dateOfJoining = 'Date of joining is required (see your offer letter).';
        const ctc = Number(f.annualCtc);
        if (!f.annualCtc || Number.isNaN(ctc) || ctc < 50000 || ctc > 50000000)
          e.annualCtc = 'Enter the annual CTC from your offer letter, in rupees (e.g. 850000).';
        if (years > 0 && f.prevEmployerName.trim().length < 2) e.prevEmployerName = 'Please give your last employer’s name.';
        if (!f.pfMemberEarlier) e.pfMemberEarlier = 'Please tell us whether you were a PF member before.';
        if (f.pfMemberEarlier === 'yes' && !f.uan) e.uan = 'Your UAN is needed to transfer your existing PF account.';
        if (!f.bankAccountHolder && !f.bankAccountNumber && !f.bankIfsc) e.bankAccountNumber = 'A bank account is required to pay your salary.';
      }

      if (f.uan && !isValidUan(f.uan)) e.uan = 'UAN is 12 digits.';
      if (f.esicIpNumber && !isValidEsicIp(f.esicIpNumber)) e.esicIpNumber = 'ESIC IP number is 10 digits.';

      const bankStarted = !!(f.bankAccountHolder || f.bankAccountNumber || f.bankIfsc);
      if (bankStarted) {
        if (!f.bankAccountHolder.trim()) e.bankAccountHolder = 'Account holder name is required.';
        if (!/^\d{9,18}$/.test(f.bankAccountNumber)) e.bankAccountNumber = 'Account number must be 9–18 digits.';
        if (!isValidIfsc(f.bankIfsc)) e.bankIfsc = 'IFSC is 11 characters, e.g. SBIN0001234.';
      }
      if (f.nomineeName.trim().length < 2) e.nomineeName = 'Nominee name is required.';
      if (!f.nomineeRelation) e.nomineeRelation = 'Please select the nominee’s relationship.';
    }

    if (stepNumber === 4) {
      settings.documentRequirements.forEach((req) => {
        if (req.required && !f.documents.find((d) => d.type === req.label)) {
          e[req.label] = `${req.label} is required.`;
        }
      });
    }

    if (stepNumber === 5) {
      if (!f.termsAccepted) e.termsAccepted = 'You must read and agree to the agreement before continuing.';
      if (!f.dataConsent) e.dataConsent = 'Your consent is needed to process your application.';
      if (!f.truthDeclaration) e.truthDeclaration = 'Please confirm that your information and documents are genuine.';
    }

    if (stepNumber === 6) {
      if (!f.signatureDataUrl || f.signatureDataUrl.length < 50) {
        e.signatureDataUrl =
          'A handwritten signature is mandatory. Please draw your signature and click "Adopt / Confirm Signature".';
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    if (currentStep === 1 && aadhaarInput.trim()) {
      // Keep only the masked form; the full number is discarded here
      setField('aadhaarMasked', maskAadhaar(aadhaarInput));
      setAadhaarInput('');
    }
    if (currentStep === 2) {
      setFormData((prev) => ({
        ...prev,
        mobileNumber: isIndian ? normaliseIndianMobile(prev.mobileNumber) : prev.mobileNumber.trim(),
        emergencyMobile: normaliseIndianMobile(prev.emergencyMobile),
      }));
    }
    setCurrentStep((prev) => Math.min(prev + 1, 6));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitApplication = async () => {
    if (!validateStep(6)) return;
    if (!agreement) {
      setSubmitError('Compliance agreement not loaded. Please refresh the page.');
      return;
    }
    // The bank number is kept only in memory; if the page was reloaded it is gone
    if ((formData.bankAccountHolder || formData.bankIfsc) && !formData.bankAccountNumber) {
      setSubmitError('For your security the bank account number is not saved between page reloads. Please re-enter it in step 3.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const f = formData;
      const permanent = f.sameAddress ? f.present : f.permanent;
      const trimAddress = (a: AddressForm): IndianAddress => ({
        line1: a.line1.trim(),
        line2: a.line2.trim() || undefined,
        city: a.city.trim(),
        district: a.district.trim(),
        state: a.state,
        pinCode: a.pinCode.trim(),
      });
      const bankName = BANKS.find((b) => f.bankIfsc.startsWith(b.code))?.name ?? `Bank (IFSC ${f.bankIfsc.slice(0, 4)})`;

      const india: IndiaProfile = {
        fatherOrSpouseName: f.fatherOrSpouseName.trim(),
        maritalStatus: f.maritalStatus,
        pan: f.pan || undefined,
        aadhaarMasked: f.aadhaarMasked || undefined,
        identityVerifiedVia: 'Not yet verified',
        voterId: f.voterId || undefined,
        passport: f.idOrPassportNumber.trim()
          ? {
              fileNumber: f.passportFileNumber.trim(),
              placeOfIssue: f.passportPlaceOfIssue.trim(),
              issueDate: f.passportIssueDate,
              expiryDate: f.passportExpiryDate,
              ecrStatus: f.ecrStatus || 'ECNR',
            }
          : undefined,
        presentAddressParts: trimAddress(f.present),
        permanentAddressParts: trimAddress(permanent),
        emergencyContact: { name: f.emergencyName.trim(), relation: f.emergencyRelation, mobile: f.emergencyMobile },
        qualification: f.qualification,
        experienceYears: Number(f.experienceYears),
        destinationCountry: isDomestic ? undefined : f.destinationCountry,
        joining: isDomestic
          ? {
              designation: f.jobTitle.trim(),
              workLocation: { city: f.workCity.trim(), state: f.workState },
              employmentType: f.employmentType,
              dateOfJoining: f.dateOfJoining,
              annualCtcInr: Number(f.annualCtc),
              probationMonths: f.employmentType === 'Intern' ? 0 : f.employmentType === 'Permanent' ? 6 : 3,
              reportingManager: f.reportingManager.trim() || undefined,
              previousEmployer: f.prevEmployerName.trim()
                ? { name: f.prevEmployerName.trim(), lastDesignation: f.prevDesignation.trim(), relievingDate: f.prevRelievingDate }
                : undefined,
              taxRegime: f.taxRegime,
              pfMemberEarlier: f.pfMemberEarlier === 'yes',
              backgroundCheck: 'Pending',
            }
          : undefined,
        currentStatus: f.currentStatus || undefined,
        occupationCategory: occupationGroupFor(f.jobTitle, f.department),
        uan: f.uan || undefined,
        esicIpNumber: f.esicIpNumber || undefined,
        bank: f.bankAccountNumber
          ? {
              accountHolder: f.bankAccountHolder.trim(),
              accountMasked: maskTail(f.bankAccountNumber),
              ifsc: f.bankIfsc,
              bankName,
            }
          : undefined,
        nominee: { name: f.nomineeName.trim(), relation: f.nomineeRelation, sharePercent: 100 },
        overseas: {},
      };

      const candidatePayload: Omit<EmployeeApplication, 'applicationId' | 'status' | 'submittedAt'> = {
        fullName: f.fullName.trim(),
        dob: f.dob,
        gender: f.gender,
        nationality: f.nationality.trim(),
        // India hiring: PAN is the identity number used to look up status
        idOrPassportNumber: isDomestic ? f.pan : f.idOrPassportNumber.trim(),
        mobileNumber: f.mobileNumber,
        email: f.email.trim(),
        presentAddress: addressToText(f.present),
        permanentAddress: addressToText(permanent),
        employeeId: f.employeeId.trim(),
        jobTitle: f.jobTitle.trim(),
        department: f.department.trim(),
        recruitmentReference: f.recruitmentReference.trim(),
        documents: f.documents,
        india,
      };

      const result = await submitNewEmployeeApplication(candidatePayload, agreement, f.signatureDataUrl, {
        noticeLanguage: f.noticeLanguage,
        purposes: isDomestic
          ? ['Employment and payroll', 'Statutory compliance (PF, ESI, income tax)', 'Background verification']
          : [
              'Recruitment processing',
              `Sharing with the named employer in ${f.destinationCountry}`,
              'Emigration clearance and visa processing',
            ],
      });

      sessionStorage.removeItem(DRAFT_KEY);

      navigate('/confirmation', {
        state: {
          applicationId: result.applicationId,
          submissionId: result.submissionId,
          fullName: f.fullName,
          jobTitle: f.jobTitle,
          agreementVersion: agreement.version,
          submittedAt: new Date().toISOString(),
        },
      });
    } catch (err: any) {
      console.error('Submission failed:', err);
      setSubmitError(err.message || 'An error occurred while submitting your application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <BackButton fallback="/" label="Home" className="-ml-1.5 mb-4" />
        {/* Header Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Official Candidate Onboarding</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isDomestic ? 'Employee Joining Form' : 'Candidate Registration'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
            Please complete all 6 sections. Fields marked * are required. Your progress is kept if you move between steps.
          </p>
        </div>

        {/* Progress Stepper Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-xs border border-slate-200 mb-8">
          <div className="grid grid-cols-6 gap-2 text-center">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isPassed = currentStep > step.id;
              const isCurrent = currentStep === step.id;

              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-200 ${
                      isPassed
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-md'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isPassed ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </div>
                  <span
                    className={`mt-2 text-[10px] sm:text-xs font-semibold truncate max-w-full ${
                      isCurrent ? 'text-blue-600' : isPassed ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="hidden sm:block text-[9px] text-slate-400 truncate max-w-full">
                    {step.subtitle}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Error Notification Banner */}
        {submitError && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Application Submission Error</p>
              <p className="mt-0.5">{submitError}</p>
            </div>
          </div>
        )}

        {/* Main Step Form Card */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 sm:p-10">
          {/* STEP 1: PERSONAL INFORMATION & PASSPORT */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  <span>Personal Information &amp; Passport</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your details exactly as printed in your passport.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <SubHeading>About you</SubHeading>
                <Field label="Full name (as in passport)" htmlFor="fullName" required error={errors.fullName} className="sm:col-span-2">
                  <input id="fullName" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="e.g. Anjali Verma" className={inputClass(errors.fullName)} autoComplete="name" />
                </Field>
                <Field label="Father's / Spouse's name" htmlFor="fatherOrSpouseName" required error={errors.fatherOrSpouseName}>
                  <input id="fatherOrSpouseName" name="fatherOrSpouseName" value={formData.fatherOrSpouseName} onChange={handleInputChange} placeholder="e.g. Rakesh Verma" className={inputClass(errors.fatherOrSpouseName)} />
                </Field>
                <Field label="Marital status" htmlFor="maritalStatus" required>
                  <select id="maritalStatus" name="maritalStatus" value={formData.maritalStatus} onChange={handleInputChange} className={inputClass()}>
                    {['Unmarried', 'Married', 'Widowed', 'Divorced'].map((m) => <option key={m}>{m}</option>)}
                  </select>
                </Field>
                <Field label="Date of birth" htmlFor="dob" required error={errors.dob}>
                  <input id="dob" type="date" name="dob" value={formData.dob} onChange={handleInputChange} className={inputClass(errors.dob)} />
                </Field>
                <Field label="Gender" htmlFor="gender" required>
                  <select id="gender" name="gender" value={formData.gender} onChange={handleInputChange} className={inputClass()}>
                    {['Male', 'Female', 'Transgender', 'Other', 'Prefer not to say'].map((g) => <option key={g}>{g}</option>)}
                  </select>
                </Field>
                <Field label="Nationality" htmlFor="nationality" required error={errors.nationality}>
                  <input id="nationality" name="nationality" value={formData.nationality} onChange={handleInputChange} className={inputClass(errors.nationality)} />
                </Field>

                <SubHeading note={isDomestic ? 'Optional for jobs in India. Leave empty if you do not have a passport.' : undefined}>
                  {isDomestic ? 'Passport (optional)' : 'Passport'}
                </SubHeading>
                <Field label="Passport number" htmlFor="idOrPassportNumber" required={!isDomestic} error={errors.idOrPassportNumber} hint="1 letter followed by 7 digits">
                  <input id="idOrPassportNumber" name="idOrPassportNumber" value={formData.idOrPassportNumber} onChange={handleInputChange} placeholder="e.g. Z5521846" maxLength={12} className={`${inputClass(errors.idOrPassportNumber)} font-mono uppercase`} />
                </Field>
                <Field label="Passport file number" htmlFor="passportFileNumber" optional hint="Printed on the last page, e.g. MU1067123456789">
                  <input id="passportFileNumber" name="passportFileNumber" value={formData.passportFileNumber} onChange={handleInputChange} maxLength={20} className={`${inputClass()} font-mono uppercase`} />
                </Field>
                <Field label="Place of issue" htmlFor="passportPlaceOfIssue" required={!isDomestic} error={errors.passportPlaceOfIssue}>
                  <input id="passportPlaceOfIssue" name="passportPlaceOfIssue" value={formData.passportPlaceOfIssue} onChange={handleInputChange} placeholder="e.g. Mumbai" className={inputClass(errors.passportPlaceOfIssue)} />
                </Field>
                {!isDomestic && (
                <Field label="Emigration status" htmlFor="ecrStatus" required={isIndian} error={errors.ecrStatus} hint="Printed as “Emigration Check Required” (ECR) on the last page; if absent, choose ECNR.">
                  <select id="ecrStatus" name="ecrStatus" value={formData.ecrStatus} onChange={handleInputChange} className={inputClass(errors.ecrStatus)}>
                    <option value="">Select…</option>
                    <option value="ECNR">ECNR – Emigration check not required</option>
                    <option value="ECR">ECR – Emigration check required</option>
                  </select>
                </Field>
                )}
                <Field label="Date of issue" htmlFor="passportIssueDate" required={!isDomestic} error={errors.passportIssueDate}>
                  <input id="passportIssueDate" type="date" name="passportIssueDate" value={formData.passportIssueDate} onChange={handleInputChange} className={inputClass(errors.passportIssueDate)} />
                </Field>
                <Field label="Date of expiry" htmlFor="passportExpiryDate" required={!isDomestic} error={errors.passportExpiryDate} hint={isDomestic ? undefined : 'Must be valid for at least 6 more months'}>
                  <input id="passportExpiryDate" type="date" name="passportExpiryDate" value={formData.passportExpiryDate} onChange={handleInputChange} className={inputClass(errors.passportExpiryDate)} />
                </Field>

                <SubHeading note="Aadhaar is voluntary. If you enter it, only the last 4 digits are kept; the full number is never stored.">
                  Indian ID numbers
                </SubHeading>
                <Field label="PAN" htmlFor="pan" required={isDomestic} optional={!isDomestic} error={errors.pan} hint="Needed for salary tax deductions in India">
                  <input id="pan" name="pan" value={formData.pan} onChange={handleInputChange} placeholder="ABCPV1234K" maxLength={10} className={`${inputClass(errors.pan)} font-mono uppercase`} />
                </Field>
                <Field
                  label="Aadhaar number"
                  htmlFor="aadhaar"
                  optional
                  error={errors.aadhaar}
                  hint={formData.aadhaarMasked && !aadhaarInput ? <>Saved as <span className="font-mono">{formData.aadhaarMasked}</span>. Type again to replace.</> : '12 digits'}
                >
                  <input
                    id="aadhaar"
                    inputMode="numeric"
                    autoComplete="off"
                    value={aadhaarInput}
                    onChange={(e) => {
                      setAadhaarInput(e.target.value.replace(/[^\d ]/g, '').slice(0, 14));
                      clearError('aadhaar');
                    }}
                    placeholder={formData.aadhaarMasked || '1234 5678 9012'}
                    className={`${inputClass(errors.aadhaar)} font-mono`}
                  />
                </Field>
                <Field label="Voter ID (EPIC)" htmlFor="voterId" optional error={errors.voterId}>
                  <input id="voterId" name="voterId" value={formData.voterId} onChange={handleInputChange} placeholder="ABC1234567" maxLength={10} className={`${inputClass(errors.voterId)} font-mono uppercase`} />
                </Field>
              </div>
            </div>
          )}

          {/* STEP 2: CONTACT INFORMATION */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-blue-600" />
                  <span>Contact &amp; Address</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Used for interview calls, medical appointments, visa updates and travel.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Mobile number" htmlFor="mobileNumber" required error={errors.mobileNumber} hint={isIndian ? '10 digits; +91 is added automatically' : undefined}>
                  <input id="mobileNumber" type="tel" name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} placeholder={isIndian ? '98200 55431' : '+44 7911 123456'} autoComplete="tel" className={inputClass(errors.mobileNumber)} />
                </Field>
                <Field label="Email address" htmlFor="email" required error={errors.email}>
                  <input id="email" type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="name@example.com" autoComplete="email" className={inputClass(errors.email)} />
                </Field>

                {(['present', 'permanent'] as const).map((which) => {
                  const a = formData[which];
                  const locked = which === 'permanent' && formData.sameAddress;
                  const err = (part: string) => errors[`${which}.${part}`];
                  return (
                    <React.Fragment key={which}>
                      <SubHeading>{which === 'present' ? 'Present address' : 'Permanent address'}</SubHeading>
                      {which === 'permanent' && (
                        <label className="sm:col-span-2 flex items-center gap-2 cursor-pointer select-none -mt-2">
                          <input type="checkbox" checked={formData.sameAddress} onChange={handleSameAddressToggle} className="w-4 h-4 text-blue-600 rounded-sm border-slate-300" />
                          <span className="text-xs text-slate-700 font-medium">Same as present address</span>
                        </label>
                      )}
                      <Field label="House no., building, street" htmlFor={`${which}-line1`} required={!locked} error={err('line1')} className="sm:col-span-2">
                        <input id={`${which}-line1`} value={a.line1} disabled={locked} onChange={(e) => setAddress(which, 'line1', e.target.value)} placeholder="e.g. H.No. 45, Civil Lines" className={inputClass(err('line1'), locked)} />
                      </Field>
                      <Field label="Area, landmark, post office" htmlFor={`${which}-line2`} optional className="sm:col-span-2">
                        <input id={`${which}-line2`} value={a.line2} disabled={locked} onChange={(e) => setAddress(which, 'line2', e.target.value)} placeholder="e.g. Near Govt. School" className={inputClass(undefined, locked)} />
                      </Field>
                      <Field label="City / town / village" htmlFor={`${which}-city`} required={!locked} error={err('city')}>
                        <input id={`${which}-city`} value={a.city} disabled={locked} onChange={(e) => setAddress(which, 'city', e.target.value)} className={inputClass(err('city'), locked)} />
                      </Field>
                      <Field label="District" htmlFor={`${which}-district`} required={!locked} error={err('district')}>
                        <input id={`${which}-district`} value={a.district} disabled={locked} onChange={(e) => setAddress(which, 'district', e.target.value)} className={inputClass(err('district'), locked)} />
                      </Field>
                      <Field label="State / union territory" htmlFor={`${which}-state`} required={!locked} error={err('state')}>
                        <select id={`${which}-state`} value={a.state} disabled={locked} onChange={(e) => setAddress(which, 'state', e.target.value)} className={inputClass(err('state'), locked)}>
                          <option value="">Select…</option>
                          {ALL_STATES_AND_UTS.map((st) => <option key={st}>{st}</option>)}
                        </select>
                      </Field>
                      <Field label="PIN code" htmlFor={`${which}-pin`} required={!locked} error={err('pinCode')}>
                        <input id={`${which}-pin`} inputMode="numeric" maxLength={6} value={a.pinCode} disabled={locked} onChange={(e) => setAddress(which, 'pinCode', e.target.value.replace(/\D/g, ''))} placeholder="e.g. 302006" className={`${inputClass(err('pinCode'), locked)} font-mono`} />
                      </Field>
                    </React.Fragment>
                  );
                })}

                <SubHeading>Emergency contact in India</SubHeading>
                <Field label="Name" htmlFor="emergencyName" required error={errors.emergencyName}>
                  <input id="emergencyName" name="emergencyName" value={formData.emergencyName} onChange={handleInputChange} className={inputClass(errors.emergencyName)} />
                </Field>
                <Field label="Relationship" htmlFor="emergencyRelation" required error={errors.emergencyRelation}>
                  <select id="emergencyRelation" name="emergencyRelation" value={formData.emergencyRelation} onChange={handleInputChange} className={inputClass(errors.emergencyRelation)}>
                    <option value="">Select…</option>
                    {RELATIONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Mobile number" htmlFor="emergencyMobile" required error={errors.emergencyMobile}>
                  <input id="emergencyMobile" type="tel" name="emergencyMobile" value={formData.emergencyMobile} onChange={handleInputChange} placeholder="94140 55120" className={inputClass(errors.emergencyMobile)} />
                </Field>
              </div>
            </div>
          )}

          {/* STEP 3: EMPLOYMENT, STATUTORY & NOMINEE */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <span>Employment, Bank &amp; Nominee</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  The job you are applying for, your experience, and where your salary and benefits should go.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <SubHeading>Position</SubHeading>
                <Field label="Position applied for" htmlFor="jobTitle" required error={errors.jobTitle}>
                  <input id="jobTitle" name="jobTitle" list="job-titles" value={formData.jobTitle} onChange={handleInputChange} placeholder="e.g. Staff Nurse, Electrician" className={inputClass(errors.jobTitle)} />
                  <datalist id="job-titles">{Array.from(new Set([...(isDomestic ? OCCUPATIONS.map((o) => o.title) : []), ...JOBS.map((j) => j.title)])).map((t) => <option key={t} value={t} />)}</datalist>
                </Field>
                <Field label="Sector" htmlFor="department" required error={errors.department}>
                  <input id="department" name="department" list="sectors" value={formData.department} onChange={handleInputChange} placeholder="e.g. Healthcare" className={inputClass(errors.department)} />
                  <datalist id="sectors">{(isDomestic ? Array.from(new Set(OCCUPATIONS.map((o) => o.category))) : SECTORS).map((s) => <option key={s} value={s} />)}</datalist>
                </Field>
                {!isDomestic && (<>
                <Field label="Destination country" htmlFor="destinationCountry" required error={errors.destinationCountry}>
                  <select id="destinationCountry" name="destinationCountry" value={formData.destinationCountry} onChange={handleInputChange} className={inputClass(errors.destinationCountry)}>
                    <option value="">Select…</option>
                    {DESTINATIONS.map((d) => <option key={d.country}>{d.country}</option>)}
                  </select>
                </Field>
                <Field label="Recruitment / demand letter reference" htmlFor="recruitmentReference" optional>
                  <input id="recruitmentReference" name="recruitmentReference" value={formData.recruitmentReference} onChange={handleInputChange} placeholder="e.g. DL-AED-2026-118" className={inputClass()} />
                </Field>
                </>)}
                {isDomestic && (<>
                  <Field label="Work location (city)" htmlFor="workCity" required error={errors.workCity}>
                    <input id="workCity" name="workCity" value={formData.workCity} onChange={handleInputChange} placeholder="e.g. Bengaluru" className={inputClass(errors.workCity)} />
                  </Field>
                  <Field label="Work location (state)" htmlFor="workState" required error={errors.workState}>
                    <select id="workState" name="workState" value={formData.workState} onChange={handleInputChange} className={inputClass(errors.workState)}>
                      <option value="">Select…</option>
                      {ALL_STATES_AND_UTS.map((st) => <option key={st}>{st}</option>)}
                    </select>
                  </Field>
                  <Field label="Employment type" htmlFor="employmentType" required>
                    <select id="employmentType" name="employmentType" value={formData.employmentType} onChange={handleInputChange} className={inputClass()}>
                      {['Permanent', 'Fixed-term', 'Contract', 'Intern', 'Apprentice'].map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </Field>
                  <Field label="Date of joining" htmlFor="dateOfJoining" required error={errors.dateOfJoining}>
                    <input id="dateOfJoining" type="date" name="dateOfJoining" value={formData.dateOfJoining} onChange={handleInputChange} className={inputClass(errors.dateOfJoining)} />
                  </Field>
                  <Field label="Annual CTC (₹)" htmlFor="annualCtc" required error={errors.annualCtc} hint={Number(formData.annualCtc) > 0 ? `₹${Number(formData.annualCtc).toLocaleString('en-IN')} a year` : 'As written in your offer letter'}>
                    <input id="annualCtc" inputMode="numeric" value={formData.annualCtc} onChange={(e) => setField('annualCtc', e.target.value.replace(/\D/g, ''))} placeholder="e.g. 850000" className={`${inputClass(errors.annualCtc)} font-mono`} />
                  </Field>
                  <Field label="Reporting manager" htmlFor="reportingManager" optional>
                    <input id="reportingManager" name="reportingManager" value={formData.reportingManager} onChange={handleInputChange} className={inputClass()} />
                  </Field>
                  <Field label="Offer letter reference" htmlFor="recruitmentReference" optional>
                    <input id="recruitmentReference" name="recruitmentReference" value={formData.recruitmentReference} onChange={handleInputChange} placeholder="e.g. OFFER-2026-1182" className={inputClass()} />
                  </Field>
                </>)}
                {!isDomestic && formData.ecrStatus === 'ECR' && ECR_COUNTRIES.has(formData.destinationCountry) && (
                  <div className="sm:col-span-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    Your passport is ECR and {formData.destinationCountry} is an ECR country, so you will need emigration
                    clearance through eMigrate and Pravasi Bharatiya Bima Yojana insurance before departure. We will arrange
                    both after selection.
                  </div>
                )}
                <Field label="Highest qualification" htmlFor="qualification" required error={errors.qualification}>
                  <select id="qualification" name="qualification" value={formData.qualification} onChange={handleInputChange} className={inputClass(errors.qualification)}>
                    <option value="">Select…</option>
                    {QUALIFICATIONS.map((q) => <option key={q}>{q}</option>)}
                  </select>
                </Field>
                <Field label="What are you doing now?" htmlFor="currentStatus" required error={errors.currentStatus}>
                  <select id="currentStatus" name="currentStatus" value={formData.currentStatus} onChange={handleInputChange} className={inputClass(errors.currentStatus)}>
                    <option value="">Select…</option>
                    {['Student', 'Fresher', 'Employed', 'Self-employed', 'Between jobs'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Years of experience" htmlFor="experienceYears" required error={errors.experienceYears}>
                  <input id="experienceYears" type="number" min={0} max={45} name="experienceYears" value={formData.experienceYears} onChange={handleInputChange} className={inputClass(errors.experienceYears)} />
                </Field>
                <Field label="Employee ID" htmlFor="employeeId" optional hint="Only if the agency has already given you one">
                  <input id="employeeId" name="employeeId" value={formData.employeeId} onChange={handleInputChange} className={inputClass()} />
                </Field>

                {isDomestic && Number(formData.experienceYears) > 0 && (<>
                  <SubHeading>Previous employer</SubHeading>
                  <Field label="Company name" htmlFor="prevEmployerName" required error={errors.prevEmployerName}>
                    <input id="prevEmployerName" name="prevEmployerName" value={formData.prevEmployerName} onChange={handleInputChange} className={inputClass(errors.prevEmployerName)} />
                  </Field>
                  <Field label="Your last designation" htmlFor="prevDesignation" optional>
                    <input id="prevDesignation" name="prevDesignation" value={formData.prevDesignation} onChange={handleInputChange} className={inputClass()} />
                  </Field>
                  <Field label="Relieving date" htmlFor="prevRelievingDate" optional>
                    <input id="prevRelievingDate" type="date" name="prevRelievingDate" value={formData.prevRelievingDate} onChange={handleInputChange} className={inputClass()} />
                  </Field>
                </>)}

                {isDomestic && (<>
                  <SubHeading>Tax &amp; PF</SubHeading>
                  <Field label="Income-tax regime" htmlFor="taxRegime" required hint="Used to calculate TDS on your salary. You can change it once a year.">
                    <select id="taxRegime" name="taxRegime" value={formData.taxRegime} onChange={handleInputChange} className={inputClass()}>
                      <option value="New">New regime (default)</option>
                      <option value="Old">Old regime (with deductions)</option>
                    </select>
                  </Field>
                  <Field label="Were you a PF member in a previous job?" htmlFor="pfMemberEarlier" required error={errors.pfMemberEarlier} hint="Needed for EPF Form 11">
                    <select id="pfMemberEarlier" name="pfMemberEarlier" value={formData.pfMemberEarlier} onChange={handleInputChange} className={inputClass(errors.pfMemberEarlier)}>
                      <option value="">Select…</option>
                      <option value="yes">Yes, I have a UAN</option>
                      <option value="no">No, this is my first PF job</option>
                    </select>
                  </Field>
                </>)}

                <SubHeading note={isDomestic ? 'Give your UAN if you were a PF member before. ESIC applies if your gross pay is up to ₹21,000 a month.' : 'Optional. Fill these only if you have worked in a company in India that deducted PF or ESI.'}>
                  PF / ESI
                </SubHeading>
                <Field label="EPF UAN" htmlFor="uan" optional error={errors.uan}>
                  <input id="uan" name="uan" inputMode="numeric" maxLength={12} value={formData.uan} onChange={(e) => setField('uan', e.target.value.replace(/\D/g, ''))} placeholder="12 digits" className={`${inputClass(errors.uan)} font-mono`} />
                </Field>
                <Field label="ESIC IP number" htmlFor="esicIpNumber" optional error={errors.esicIpNumber}>
                  <input id="esicIpNumber" name="esicIpNumber" inputMode="numeric" maxLength={10} value={formData.esicIpNumber} onChange={(e) => setField('esicIpNumber', e.target.value.replace(/\D/g, ''))} placeholder="10 digits" className={`${inputClass(errors.esicIpNumber)} font-mono`} />
                </Field>

                <SubHeading note={isDomestic ? 'Your salary will be paid into this account. Only the last 4 digits of the account number are stored.' : 'Optional, but needed later to receive salary transfers. Only the last 4 digits of the account number are stored.'}>
                  Bank account in India
                </SubHeading>
                <Field label="Account holder name" htmlFor="bankAccountHolder" error={errors.bankAccountHolder}>
                  <input id="bankAccountHolder" name="bankAccountHolder" value={formData.bankAccountHolder} onChange={handleInputChange} className={inputClass(errors.bankAccountHolder)} />
                </Field>
                <Field label="Account number" htmlFor="bankAccountNumber" error={errors.bankAccountNumber}>
                  <input id="bankAccountNumber" inputMode="numeric" autoComplete="off" maxLength={18} value={formData.bankAccountNumber} onChange={(e) => setField('bankAccountNumber', e.target.value.replace(/\D/g, ''))} className={`${inputClass(errors.bankAccountNumber)} font-mono`} />
                </Field>
                <Field label="IFSC" htmlFor="bankIfsc" error={errors.bankIfsc} hint={BANKS.find((b) => formData.bankIfsc.startsWith(b.code))?.name}>
                  <input id="bankIfsc" name="bankIfsc" maxLength={11} value={formData.bankIfsc} onChange={handleInputChange} placeholder="SBIN0001234" className={`${inputClass(errors.bankIfsc)} font-mono uppercase`} />
                </Field>

                <SubHeading>Nominee (for insurance and benefits)</SubHeading>
                <Field label="Nominee name" htmlFor="nomineeName" required error={errors.nomineeName}>
                  <input id="nomineeName" name="nomineeName" value={formData.nomineeName} onChange={handleInputChange} className={inputClass(errors.nomineeName)} />
                </Field>
                <Field label="Relationship" htmlFor="nomineeRelation" required error={errors.nomineeRelation}>
                  <select id="nomineeRelation" name="nomineeRelation" value={formData.nomineeRelation} onChange={handleInputChange} className={inputClass(errors.nomineeRelation)}>
                    <option value="">Select…</option>
                    {RELATIONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>
              </div>
            </div>
          )}

          {/* STEP 4: SUPPORTING DOCUMENTS */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>Supporting Documents Upload</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Upload company-required documents in PDF, JPEG, or PNG format. Maximum file size is strictly enforced.
                </p>
              </div>

              <div className="space-y-4">
                {settings.documentRequirements.map((req) => {
                  const existingDoc = formData.documents.find((d) => d.type === req.label);
                  const hasError = !!errors[req.label];

                  return (
                    <div
                      key={req.id}
                      className={`p-4 rounded-xl border transition ${
                        existingDoc
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : hasError
                          ? 'bg-rose-50/40 border-rose-300'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-900">{req.label}</h3>
                            {req.required ? (
                              <span className="text-[10px] font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full">
                                Mandatory
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                                Optional
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Accepted: {req.allowedFormats.map((f) => f.split('/')[1].toUpperCase()).join(', ')} &bull; Max {req.maxSizeMB} MB
                          </p>
                        </div>

                        {/* Upload Button or Uploaded Card */}
                        <div className="flex items-center gap-2">
                          {existingDoc ? (
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-medium">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span className="truncate max-w-[140px] sm:max-w-[200px]">{existingDoc.name}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => removeDocument(req.label)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition"
                                title="Remove File"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:text-slate-900 cursor-pointer shadow-xs transition">
                              <Upload className="w-4 h-4 text-blue-600" />
                              <span>Select Document</span>
                              <input
                                type="file"
                                className="hidden"
                                accept={req.allowedFormats.join(',')}
                                onChange={(e) =>
                                  handleFileUpload(e, req.label, req.maxSizeMB, req.allowedFormats)
                                }
                              />
                            </label>
                          )}
                        </div>
                      </div>

                      {hasError && <p className="mt-2 text-xs font-medium text-rose-600">{errors[req.label]}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: COMPLIANCE AND TERMS & CONDITIONS */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-blue-600" />
                    <span>Compliance &amp; Terms and Conditions</span>
                  </h2>
                  {agreement && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                      Version {agreement.version} · Published
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Please read the current published agreement carefully before you accept it.
                </p>
              </div>

              {isLoadingAgreement ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
                  <p className="text-xs">Loading the current agreement...</p>
                </div>
              ) : agreement ? (
                <div className="space-y-4">
                  {/* Agreement Metadata Banner */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Document Title</span>
                      <span className="font-semibold text-slate-900">{agreement.title}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Issuing Company</span>
                      <span className="font-semibold text-slate-900">{agreement.companyName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Version Number</span>
                      <span className="font-semibold text-blue-600">v{agreement.version}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Effective Date</span>
                      <span className="font-semibold text-slate-900">{agreement.effectiveDate}</span>
                    </div>
                  </div>

                  {/* Full Agreement Text Scroll Area */}
                  <div className="p-4 sm:p-6 bg-slate-900 text-slate-200 rounded-xl max-h-72 sm:max-h-80 overflow-y-auto text-xs leading-relaxed font-sans border border-slate-800 whitespace-pre-line shadow-inner">
                    {agreement.content}
                  </div>

                  {/* Mandatory Checkbox - EXACT LABEL AS SPECIFIED IN USER PROMPT */}
                  <div className="pt-2">
                    <label className="flex items-start gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-50 cursor-pointer select-none transition">
                      <input
                        type="checkbox"
                        checked={formData.termsAccepted}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, termsAccepted: e.target.checked }));
                          if (errors.termsAccepted) {
                            setErrors((prev) => {
                              const copy = { ...prev };
                              delete copy.termsAccepted;
                              return copy;
                            });
                          }
                        }}
                        className="w-5 h-5 text-blue-600 rounded-md border-slate-300 focus:ring-blue-500 mt-0.5 flex-shrink-0"
                      />
                      <div className="text-xs">
                        <span className="font-bold text-slate-900 block text-sm">
                          I have read and agree to the Terms and Conditions.
                        </span>
                        <span className="text-slate-600 block mt-1">
                          By checking this box, I acknowledge that I have thoroughly read, understood, and consented
                          to all clauses of Compliance Agreement Version {agreement.version}.
                        </span>
                      </div>
                    </label>

                    {errors.termsAccepted && (
                      <p className="mt-2 text-xs font-semibold text-rose-600">{errors.termsAccepted}</p>
                    )}
                  </div>

                  {/* DPDP Act consent and truthfulness declaration */}
                  <div className="pt-2 space-y-3">
                    <div className="p-4 rounded-xl border border-slate-200 bg-white text-xs space-y-3">
                      <div>
                        <span className="font-bold text-slate-900 block text-sm">Consent to use your personal data</span>
                        <span className="text-slate-600 block mt-1">
                          Under the Digital Personal Data Protection Act, 2023, {settings.companyName} will use your data only
                          for:{' '}
                          {isDomestic ? (
                            <>(1) your employment and payroll, (2) statutory compliance such as PF, ESI and income-tax deductions, and (3) background verification.</>
                          ) : (
                            <>
                              (1) processing your application, (2) sharing your details with the named employer in{' '}
                              {formData.destinationCountry || 'the destination country'}, and (3) emigration clearance, visa and travel.
                            </>
                          )} You can ask to see, correct or erase your data, or withdraw consent, by writing to{' '}
                          {settings.grievanceOfficer?.email || settings.contactEmail}.
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <label htmlFor="noticeLanguage" className="text-slate-700 font-semibold">
                          Preferred language for notices:
                        </label>
                        <select
                          id="noticeLanguage"
                          name="noticeLanguage"
                          value={formData.noticeLanguage}
                          onChange={handleInputChange}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        >
                          {NOTICE_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                        </select>
                      </div>
                      <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={formData.dataConsent}
                          onChange={(e) => setField('dataConsent', e.target.checked)}
                          className="w-5 h-5 text-blue-600 rounded-md border-slate-300 mt-0.5 flex-shrink-0"
                        />
                        <span className="text-slate-900 font-semibold">I give my consent for these purposes.</span>
                      </label>
                    </div>
                    {errors.dataConsent && <p className="text-xs font-semibold text-rose-600">{errors.dataConsent}</p>}

                    <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white cursor-pointer select-none text-xs">
                      <input
                        type="checkbox"
                        checked={formData.truthDeclaration}
                        onChange={(e) => setField('truthDeclaration', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded-md border-slate-300 mt-0.5 flex-shrink-0"
                      />
                      <span className="text-slate-900">
                        <span className="font-semibold block">I declare that all information and documents I have given are true and genuine.</span>
                        <span className="text-slate-600 block mt-1">
                          I understand that giving false information or forged documents is an offence and will cancel my application.
                        </span>
                      </span>
                    </label>
                    {errors.truthDeclaration && <p className="text-xs font-semibold text-rose-600">{errors.truthDeclaration}</p>}
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-rose-600 text-xs">
                  Could not load compliance agreement. Please verify connection.
                </div>
              )}
            </div>
          )}

          {/* STEP 6: DIGITAL SIGNATURE */}
          {currentStep === 6 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <PenTool className="w-5 h-5 text-blue-600" />
                  <span>Digital Handwritten Signature</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Sign with your finger on touchscreens, stylus on tablets, or mouse/trackpad. Typed signatures are forbidden.
                </p>
              </div>

              {/* Candidate Submission Summary */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Signatory Legal Name:</span>
                  <span className="font-semibold text-slate-900">{formData.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isDomestic ? 'PAN:' : 'Passport number:'}</span>
                  <span className="font-mono font-semibold text-slate-900">{isDomestic ? formData.pan : formData.idOrPassportNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Agreement Version:</span>
                  <span className="font-semibold text-blue-700">v{agreement?.version || '1.0'}</span>
                </div>
              </div>

              {/* Handwritten Signature Pad Canvas */}
              <div>
                <SignatureCanvas
                  onSignatureCaptured={(dataUrl) => {
                    setFormData((prev) => ({ ...prev, signatureDataUrl: dataUrl }));
                    if (dataUrl) {
                      setErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.signatureDataUrl;
                        return copy;
                      });
                    }
                  }}
                  initialSignature={formData.signatureDataUrl}
                  disabled={isSubmitting}
                />

                {errors.signatureDataUrl && (
                  <p className="mt-2 text-xs font-semibold text-rose-600">{errors.signatureDataUrl}</p>
                )}
              </div>

              {/* Legal Notice */}
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                <span className="font-semibold">Legal Notice:</span> Under the UNCITRAL Model Law on Electronic Signatures
                and international employment protocols, this handwritten digital signature has full legal validity. Submitting
                an authentic signature seals your official application for international manpower placement.
              </div>
            </div>
          )}

          {/* Form Actions (Back / Next / Submit) */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition focus:outline-hidden disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back: {STEPS[currentStep - 2]?.title}</span>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            {currentStep < 6 ? (
              <button
                type="button"
                onClick={handleNext}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-sm transition focus:outline-hidden"
              >
                <span>Continue to {STEPS[currentStep]?.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitApplication}
                disabled={isSubmitting}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3 rounded-xl text-xs font-bold text-white transition focus:outline-hidden shadow-md ${
                  formData.signatureDataUrl
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                    : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/20'
                } disabled:opacity-50`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting your application...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit Complete Application</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
