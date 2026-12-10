import type { BusinessMode } from '../../types';

/** Everything on the home page that depends on the business mode */
export const COPY: Record<
  BusinessMode,
  {
    eyebrow: string;
    headline: string;
    lead: string;
    cta: string;
    facts: [string, string][];
    steps: { title: string; body: string }[];
    processLead: string;
    specimen: { title: string; ref: string; rows: [string, string][]; seal: string; signer: string };
    candidates: { heading: string; body: string };
    staff: { heading: string; body: string };
    commitment: { heading: string; body: string };
  }
> = {
  overseas: {
    eyebrow: 'Overseas employment onboarding',
    headline: 'Register, sign and track your overseas employment in one place.',
    lead: 'Complete your candidate file, review the current deployment agreement and sign it by hand, online. Our compliance team reviews every application, and you can check its status at any time.',
    cta: 'Begin registration',
    facts: [
      ['6 steps', 'from personal details to signature'],
      ['Versioned', 'agreements, never edited after publishing'],
      ['ECR / PBBY', 'emigration clearance and insurance handled'],
    ],
    steps: [
      { title: 'Personal & passport', body: 'Name, family details, passport with ECR/ECNR status, and optional PAN, Aadhaar or Voter ID.' },
      { title: 'Contact & address', body: 'Mobile, email, present and permanent address with PIN code, and an emergency contact.' },
      { title: 'Job & bank', body: 'Position, destination country, qualification, experience, bank account and nominee.' },
      { title: 'Documents', body: 'Passport pages, photograph, certificates and medical report. Formats are checked on upload.' },
      { title: 'Agreement & consent', body: 'Read the current agreement and give consent for how your data is used.' },
      { title: 'Signature', body: 'Sign by hand on your phone or computer. The signature is sealed to the version you accepted.' },
    ],
    processLead: 'The form is split into six short sections. Your progress is kept as you go, and nothing is submitted until you sign in the final step.',
    specimen: {
      title: 'Candidate Application Record',
      ref: 'FORM A-1',
      rows: [
        ['Full legal name', 'Anjali Verma'],
        ['Nationality', 'Indian (ECNR)'],
        ['Passport no.', 'Z55•••46'],
        ['Position', 'Staff Nurse'],
        ['Destination', 'Dubai, UAE'],
        ['Agreement', 'Version 1.1'],
      ],
      seal: 'For deployment',
      signer: 'Candidate signature',
    },
    candidates: { heading: 'Already applied?', body: 'Use your application reference and passport number to see whether your file is pending, approved, or needs a correction from you.' },
    staff: { heading: 'Review and approve applications', body: 'Check documents and signatures, request corrections, publish new agreement versions and keep a full audit trail of every decision.' },
    commitment: {
      heading: 'Published agreements are never edited. Every signature stays tied to the exact text the candidate agreed to.',
      body: 'Changes to terms are issued as a new, dated version. Each candidate record keeps its agreement snapshot, signature time stamp and the full administrative history.',
    },
  },
  domestic: {
    eyebrow: 'Employee onboarding',
    headline: 'Complete your joining formalities online, before your first day.',
    lead: 'Share your details and documents, set up PF, salary and tax, read your appointment terms and sign by hand. Our HR team verifies everything, and you can check progress at any time.',
    cta: 'Start joining form',
    facts: [
      ['6 steps', 'from personal details to signature'],
      ['PF · ESI · TDS', 'statutory set-up done in one go'],
      ['DPDP Act', 'your data used only for employment'],
    ],
    steps: [
      { title: 'Personal & ID', body: 'Name, family details, PAN, and optional Aadhaar, Voter ID or passport.' },
      { title: 'Contact & address', body: 'Mobile, email, present and permanent address with PIN code, and an emergency contact.' },
      { title: 'Job, pay & PF', body: 'Designation, work location, joining date, CTC, previous employer, tax regime, PF / ESI and bank account.' },
      { title: 'Documents', body: 'PAN card, photograph, address proof, degree, cancelled cheque and relieving letter.' },
      { title: 'Terms & consent', body: 'Read your appointment terms and company policies (code of conduct, POSH, confidentiality) and give data consent.' },
      { title: 'Signature', body: 'Sign by hand on your phone or computer. The signature is sealed to the version you accepted.' },
    ],
    processLead: 'Six short sections. Your progress is kept as you go, and nothing is submitted until you sign in the final step.',
    specimen: {
      title: 'Employee Joining Record',
      ref: 'FORM J-1',
      rows: [
        ['Full name', 'Ritu Sharma'],
        ['PAN', 'BQK••4821L'],
        ['Designation', 'Software Engineer'],
        ['Location', 'Bengaluru'],
        ['Date of joining', '01 Dec 2026'],
        ['PF', 'UAN 1009•••5678'],
      ],
      seal: 'Onboarded',
      signer: 'Employee signature',
    },
    candidates: { heading: 'Already submitted?', body: 'Use your reference number and PAN to see whether your joining file is under review, complete, or needs something from you.' },
    staff: { heading: 'Verify and onboard new joiners', body: 'Check documents and background, request corrections, publish policy versions and keep a full audit trail of every decision.' },
    commitment: {
      heading: 'Published terms are never edited. Every signature stays tied to the exact text the employee agreed to.',
      body: 'Policy changes are issued as a new, dated version. Each employee record keeps its terms snapshot, signature time stamp and the full HR history.',
    },
  },
};

