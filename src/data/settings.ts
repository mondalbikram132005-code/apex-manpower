/** Company profile used by the sample database and as the app's initial settings. */
import type { BusinessMode, CompanySettings } from '../types';

const ANY_DOC = ['application/pdf', 'image/jpeg', 'image/png'];

/** Document checklist for each business mode; switching mode swaps the list. */
export const DOC_REQUIREMENTS_BY_MODE: Record<BusinessMode, CompanySettings['documentRequirements']> = {
  overseas: [
    { id: 'doc-passport', label: 'Passport (first and last pages)', required: true, allowedFormats: ANY_DOC, maxSizeMB: 5 },
    { id: 'doc-photo', label: 'Passport-size Photograph (white background)', required: true, allowedFormats: ['image/jpeg', 'image/png'], maxSizeMB: 2 },
    { id: 'doc-education', label: 'Highest Educational / ITI / Trade Certificate', required: true, allowedFormats: ANY_DOC, maxSizeMB: 5 },
    { id: 'doc-medical', label: 'Medical Fitness Certificate (approved centre)', required: false, allowedFormats: ANY_DOC, maxSizeMB: 5 },
    { id: 'doc-pan', label: 'PAN Card', required: false, allowedFormats: ANY_DOC, maxSizeMB: 2 },
    { id: 'doc-bank', label: 'Bank Passbook or Cancelled Cheque', required: false, allowedFormats: ANY_DOC, maxSizeMB: 2 },
  ],
  domestic: [
    { id: 'doc-pan', label: 'PAN Card', required: true, allowedFormats: ANY_DOC, maxSizeMB: 2 },
    { id: 'doc-photo', label: 'Passport-size Photograph', required: true, allowedFormats: ['image/jpeg', 'image/png'], maxSizeMB: 2 },
    { id: 'doc-address', label: 'Address Proof (Aadhaar, Voter ID, Passport or utility bill)', required: true, allowedFormats: ANY_DOC, maxSizeMB: 3 },
    { id: 'doc-education', label: 'Highest Educational Certificate / Degree', required: true, allowedFormats: ANY_DOC, maxSizeMB: 5 },
    { id: 'doc-bank', label: 'Cancelled Cheque or Bank Passbook (for salary)', required: true, allowedFormats: ANY_DOC, maxSizeMB: 2 },
    { id: 'doc-relieving', label: 'Relieving / Experience Letter from Previous Employer', required: false, allowedFormats: ANY_DOC, maxSizeMB: 3 },
    { id: 'doc-payslips', label: 'Last 3 Months’ Payslips', required: false, allowedFormats: ANY_DOC, maxSizeMB: 5 },
  ],
};

export const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'Apex Global Manpower Services Pvt. Ltd.',
  businessMode: 'overseas',
  companyLogo: '',
  contactEmail: 'compliance@apexmanpower.in',
  contactPhone: '+91 22 4917 5500',
  address: 'Office 1204, Kamala Mills Compound, Lower Parel, Mumbai, Maharashtra 400013',
  // Recruiting Agent registration certificate under the Emigration Act, 1983 (sample number)
  licenseNumber: 'B-0847/MUM/PER/1000+/5/9634/2019',
  gstin: '27AAKCA4821Q1Z6',
  cin: 'U74910MH2012PTC234567',
  poeOffice: 'Protector of Emigrants, Mumbai',
  grievanceOfficer: { name: 'Priya Nair', email: 'grievance@apexmanpower.in', phone: '+91 22 4917 5520' },
  requiredFields: [
    'fullName', 'dob', 'gender', 'nationality', 'idOrPassportNumber', 'mobileNumber', 'email',
    'presentAddress', 'permanentAddress', 'jobTitle', 'department',
  ],
  documentRequirements: DOC_REQUIREMENTS_BY_MODE.overseas,
};
