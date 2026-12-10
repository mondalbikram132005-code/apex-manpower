/**
 * What the business uses the portal for:
 *  - overseas: an Indian recruitment agency placing workers with foreign employers
 *  - domestic: an Indian company or startup onboarding its own employees in India
 */
export type BusinessMode = 'overseas' | 'domestic';

/** Staff and admin roles (see lib/access.ts for what each can do) */
export type AdminRole = 'super_admin' | 'operations_admin' | 'compliance_officer' | 'recruitment_executive' | 'auditor';

export type ApplicationStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Correction Requested'
  | 'Approved'
  | 'Rejected';

export interface UploadedDocument {
  id: string;
  name: string;
  type: string; // e.g. 'Passport', 'National ID', 'Photo', 'CV', 'Medical Certificate'
  fileSize: number;
  dataUrl?: string; // Stored base64 / data URL for preview/download
  storagePath?: string;
  uploadedAt: string;
}

/** Structured Indian postal address */
export interface IndianAddress {
  line1: string;
  line2?: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
}

export interface PersonContact {
  name: string;
  relation: string;
  mobile: string;
}

/** India-specific identity, statutory and overseas-employment details (all optional) */
export interface IndiaProfile {
  fatherOrSpouseName?: string;
  maritalStatus?: 'Unmarried' | 'Married' | 'Widowed' | 'Divorced';
  /** PAN, e.g. BQKPV4821L */
  pan?: string;
  /** Only the masked form is ever stored, e.g. "XXXX XXXX 4821" (UIDAI masking norms) */
  aadhaarMasked?: string;
  /** How identity was verified; Aadhaar is voluntary for private employers */
  identityVerifiedVia?: 'DigiLocker' | 'Physical documents' | 'Aadhaar offline XML' | 'Not yet verified';
  voterId?: string;
  passport?: {
    fileNumber: string;
    placeOfIssue: string;
    issueDate: string;
    expiryDate: string;
    /** ECR = Emigration Check Required, ECNR = not required */
    ecrStatus: 'ECR' | 'ECNR';
  };
  presentAddressParts?: IndianAddress;
  permanentAddressParts?: IndianAddress;
  emergencyContact?: PersonContact;
  qualification?: string;
  experienceYears?: number;
  destinationCountry?: string;
  foreignEmployer?: string;
  offeredSalary?: { amount: number; currency: string };
  /** EPF Universal Account Number (12 digits), if previously in formal employment */
  uan?: string;
  esicIpNumber?: string;
  bank?: { accountHolder: string; accountMasked: string; ifsc: string; bankName: string };
  nominee?: { name: string; relation: string; sharePercent: number };
  overseas?: {
    eMigrateReference?: string;
    emigrationClearanceNo?: string;
    /** Pravasi Bharatiya Bima Yojana policy (mandatory for ECR emigrants) */
    pbbyPolicyNo?: string;
    serviceCharge?: { amountInr: number; gstInr: number; receiptNo: string; paidAt: string };
    visaNumber?: string;
    expectedDeploymentDate?: string;
  };
  /** India hiring (domestic mode): the job the person is joining */
  joining?: {
    designation: string;
    workLocation: { city: string; state: string };
    employmentType: 'Permanent' | 'Fixed-term' | 'Contract' | 'Intern' | 'Apprentice';
    dateOfJoining: string;
    /** Annual cost to company, in rupees */
    annualCtcInr: number;
    probationMonths: number;
    reportingManager?: string;
    previousEmployer?: { name: string; lastDesignation: string; relievingDate: string };
    /** Income-tax regime chosen for salary TDS */
    taxRegime: 'New' | 'Old';
    /** Was a PF member before (EPF Form 11) */
    pfMemberEarlier: boolean;
    backgroundCheck?: 'Pending' | 'Clear' | 'Discrepancy found';
  };
  /** Occupation group, e.g. "Technology", "Healthcare", "Students & Trainees" */
  occupationCategory?: string;
  /** What the person is doing now: Student, Fresher, Employed, Self-employed or Between jobs */
  currentStatus?: 'Student' | 'Fresher' | 'Employed' | 'Self-employed' | 'Between jobs';
  consentId?: string;
  /** Date after which the record is due for erasure */
  retainUntil?: string;
}

export interface EmployeeApplication {
  id?: string;
  applicationId: string; // Unique reference ID, e.g., APP-2026-94812
  
  // Personal Information
  fullName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Transgender' | 'Other' | 'Prefer not to say';
  nationality: string;
  idOrPassportNumber: string;

  // Contact Information
  mobileNumber: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;

  // Employment Information
  employeeId?: string;
  jobTitle: string;
  department: string;
  recruitmentReference?: string;

  // Supporting Documents
  documents: UploadedDocument[];

  // Workflow State
  status: ApplicationStatus;
  latestSubmissionId?: string;
  acceptedAgreementVersion?: string;
  correctionNotes?: string;
  rejectionReason?: string;
  
  // Timestamps
  submittedAt: string;
  updatedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  approvedAt?: string;
  approvedBy?: string;

  /** India-specific details (present on records from the Indian sample data) */
  india?: IndiaProfile;

  /** Which kind of hiring this record belongs to (missing = overseas, for older records) */
  track?: BusinessMode;
}

export interface ComplianceAgreement {
  id?: string;
  agreementId: string;
  title: string;
  companyName: string;
  version: string; // e.g., "1.0", "1.1", "2.0"
  content: string; // Full legal text
  effectiveDate: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  publishedAt?: string;
  publishedBy?: string;
  /** Which business mode this agreement is for (missing = overseas) */
  mode?: BusinessMode;
}

export interface SubmissionSnapshot {
  id?: string;
  submissionId: string;
  applicationId: string;
  fieldSnapshot: Partial<EmployeeApplication>;
  acceptedAgreementId: string;
  acceptedAgreementVersion: string;
  acceptedAgreementTitle: string;
  agreementTermsChecked: boolean;
  acceptanceTimestamp: string;
  signatureDataUrl: string; // Captured PNG data URL
  signatureStoragePath?: string;
  submissionTimestamp: string;
}

export interface ApprovalHistoryItem {
  id?: string;
  historyId: string;
  applicationId: string;
  actionType: 'submitted' | 'approved' | 'rejected' | 'correction_requested' | 'edited' | 'resubmitted';
  adminUid?: string;
  adminEmail?: string;
  timestamp: string;
  reason?: string;
  changes?: Record<string, { from: any; to: any }>;
}

export interface AuditLogItem {
  id?: string;
  logId: string;
  actor: string; // UID, email, or "Applicant System"
  eventType:
    | 'EMPLOYEE_SUBMITTED'
    | 'COMPLIANCE_ACCEPTED'
    | 'SIGNATURE_SUBMITTED'
    | 'APPLICATION_APPROVED'
    | 'APPLICATION_REJECTED'
    | 'CORRECTION_REQUESTED'
    | 'EMPLOYEE_EDITED'
    | 'COMPLIANCE_VERSION_PUBLISHED'
    | 'COMPLIANCE_DRAFT_CREATED'
    | 'ADMIN_LOGIN'
    | 'SETTINGS_UPDATED';
  affectedRecord: string;
  timestamp: string;
  summary: string;
  metadata?: Record<string, any>;
}

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: AdminRole;
  status: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt?: string;
}

export interface CompanySettings {
  companyName: string;
  /** Overseas recruitment agency, or Indian company / startup hiring in India */
  businessMode?: BusinessMode;
  /** Website design: 'v2' Official (default) or 'v1' Ledger (editorial) */
  designVersion?: 'v1' | 'v2';
  /** Goods and Services Tax registration */
  gstin?: string;
  /** Corporate Identification Number (Companies Act, 2013) */
  cin?: string;
  /** Protector of Emigrants office the Recruiting Agent licence is registered with */
  poeOffice?: string;
  grievanceOfficer?: { name: string; email: string; phone: string };
  companyLogo?: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  licenseNumber: string;
  requiredFields: string[];
  documentRequirements: {
    id: string;
    label: string;
    required: boolean;
    allowedFormats: string[]; // e.g. ['image/jpeg', 'image/png', 'application/pdf']
    maxSizeMB: number;
  }[];
}

// ----------------- DPDP / compliance records -----------------

/** Record of consent given under the Digital Personal Data Protection Act, 2023 */
export interface ConsentRecord {
  consentId: string;
  applicationId: string;
  noticeVersion: string;
  noticeLanguage: string;
  purposes: string[];
  givenAt: string;
  withdrawnAt?: string;
  channel: 'Web portal' | 'Branch office';
}

/** A candidate's request to exercise their data rights */
export interface DataRequest {
  requestId: string;
  applicationId: string;
  type: 'Access' | 'Correction' | 'Erasure' | 'Nomination';
  details: string;
  status: 'Open' | 'In progress' | 'Closed';
  raisedAt: string;
  dueBy: string;
  resolvedAt?: string;
  handledBy?: string;
  /** Staff member the request is assigned to */
  assignedTo?: string;
}

export interface Grievance {
  grievanceId: string;
  applicationId: string;
  category: string;
  description: string;
  channel: 'Portal' | 'Phone' | 'Email' | 'MADAD';
  status: 'Open' | 'Acknowledged' | 'Resolved';
  raisedAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  resolution?: string;
  handledBy?: string;
  /** Staff member the grievance is assigned to */
  assignedTo?: string;
}
