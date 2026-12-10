/**
 * Occupation catalogue for India hiring (and the professional roles used for
 * overseas placement). Each occupation lists where that work concentrates in
 * India ("hubs"), so tech jobs cluster in Bengaluru / Hyderabad / Pune,
 * manufacturing in Chennai / Pune / Ahmedabad, farming roles in Punjab and
 * Madhya Pradesh, tourism in Goa and Rajasthan, and so on.
 *
 * Salary ranges are rough sample figures for mock data, not market advice.
 */

export const OCCUPATION_CATEGORIES = [
  'Technology',
  'Engineering',
  'Healthcare',
  'Education',
  'Finance & Banking',
  'Business & Management',
  'Sales & Marketing',
  'Creative & Media',
  'Legal & Compliance',
  'Hospitality & Retail',
  'Skilled Trades & Construction',
  'Logistics & Transport',
  'Agriculture',
  'Students & Trainees',
] as const;

export type OccupationCategory = (typeof OCCUPATION_CATEGORIES)[number];

export type EmploymentType = 'Permanent' | 'Fixed-term' | 'Contract' | 'Intern' | 'Apprentice';

/** What a person is doing right now, before this job */
export const CURRENT_STATUSES = ['Student', 'Fresher', 'Employed', 'Self-employed', 'Between jobs'] as const;
export type CurrentStatus = (typeof CURRENT_STATUSES)[number];

export interface Occupation {
  title: string;
  category: OccupationCategory;
  qualifications: string[];
  /** Annual CTC range in lakh rupees */
  ctcLpa: [number, number];
  types: EmploymentType[];
  minExp: number;
  maxExp: number;
  femaleShare: number;
  /** Cities where this work concentrates; empty = anywhere (often the person's home town) */
  hubs: string[];
  /** Work usually happens close to home (teachers, nurses, electricians…) */
  local?: boolean;
}

const TECH_HUBS = ['Bengaluru', 'Hyderabad', 'Pune', 'Chennai', 'Noida', 'Gurugram', 'Kochi', 'Thiruvananthapuram', 'Ahmedabad', 'Kolkata', 'Bhubaneswar', 'Jaipur', 'Indore', 'Mohali', 'Coimbatore'];
const METRO = ['Mumbai', 'New Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Gurugram', 'Noida'];
const MFG = ['Chennai', 'Pune', 'Ahmedabad', 'Vadodara', 'Coimbatore', 'Jamshedpur', 'Ludhiana', 'Faridabad', 'Rajkot', 'Nashik', 'Bhilai'];
const TOURISM = ['Panaji', 'Margao', 'Jaipur', 'Udaipur', 'Kochi', 'Shimla', 'Dharamshala', 'Gangtok', 'Leh', 'Srinagar', 'Mysuru', 'Puducherry'];

export const OCCUPATIONS: Occupation[] = [
  // Technology
  { title: 'Software Engineer', category: 'Technology', qualifications: ['B.Tech (Computer Science)', 'B.E. (IT)', 'MCA'], ctcLpa: [6, 16], types: ['Permanent'], minExp: 0, maxExp: 4, femaleShare: 0.35, hubs: TECH_HUBS },
  { title: 'Senior Software Engineer', category: 'Technology', qualifications: ['B.Tech (Computer Science)', 'M.Tech'], ctcLpa: [16, 34], types: ['Permanent'], minExp: 4, maxExp: 10, femaleShare: 0.3, hubs: TECH_HUBS.slice(0, 8) },
  { title: 'Data Scientist', category: 'Technology', qualifications: ['B.Tech', 'M.Sc. (Statistics)', 'M.Tech (Data Science)'], ctcLpa: [10, 28], types: ['Permanent'], minExp: 1, maxExp: 7, femaleShare: 0.35, hubs: ['Bengaluru', 'Hyderabad', 'Pune', 'Gurugram', 'Mumbai'] },
  { title: 'DevOps Engineer', category: 'Technology', qualifications: ['B.Tech', 'B.Sc. (Computer Science)'], ctcLpa: [8, 22], types: ['Permanent'], minExp: 2, maxExp: 8, femaleShare: 0.2, hubs: TECH_HUBS.slice(0, 7) },
  { title: 'Cybersecurity Analyst', category: 'Technology', qualifications: ['B.Tech + CEH', 'B.Sc. (IT) + Security+'], ctcLpa: [7, 20], types: ['Permanent'], minExp: 1, maxExp: 7, femaleShare: 0.25, hubs: ['Bengaluru', 'Hyderabad', 'Pune', 'Noida', 'Gurugram', 'Chennai'] },
  { title: 'Cloud Architect', category: 'Technology', qualifications: ['B.Tech + AWS / Azure certification'], ctcLpa: [28, 55], types: ['Permanent'], minExp: 8, maxExp: 15, femaleShare: 0.2, hubs: ['Bengaluru', 'Hyderabad', 'Pune', 'Gurugram'] },
  { title: 'QA Engineer', category: 'Technology', qualifications: ['B.Tech', 'B.Sc. (Computer Science)', 'BCA'], ctcLpa: [4.5, 10], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 5, femaleShare: 0.4, hubs: TECH_HUBS },
  { title: 'UI/UX Designer', category: 'Technology', qualifications: ['B.Des', 'M.Des', 'Diploma in Interaction Design'], ctcLpa: [6, 18], types: ['Permanent'], minExp: 1, maxExp: 6, femaleShare: 0.5, hubs: ['Bengaluru', 'Pune', 'Mumbai', 'Gurugram', 'Hyderabad'] },
  { title: 'IT Support Technician', category: 'Technology', qualifications: ['Diploma (Computer Hardware)', 'BCA', 'CCNA'], ctcLpa: [2.4, 4.8], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 6, femaleShare: 0.15, hubs: [], local: true },
  // Engineering
  { title: 'Civil Engineer', category: 'Engineering', qualifications: ['B.Tech (Civil)', 'Diploma in Civil Engineering'], ctcLpa: [3.5, 9], types: ['Permanent', 'Fixed-term'], minExp: 0, maxExp: 8, femaleShare: 0.15, hubs: [...METRO, 'Lucknow', 'Patna', 'Bhubaneswar', 'Guwahati'] },
  { title: 'Mechanical Engineer', category: 'Engineering', qualifications: ['B.Tech (Mechanical)', 'Diploma in Mechanical Engineering'], ctcLpa: [4, 10], types: ['Permanent'], minExp: 0, maxExp: 8, femaleShare: 0.1, hubs: MFG },
  { title: 'Electrical Engineer', category: 'Engineering', qualifications: ['B.Tech (Electrical)', 'Diploma in Electrical Engineering'], ctcLpa: [4, 10], types: ['Permanent'], minExp: 0, maxExp: 8, femaleShare: 0.1, hubs: [...MFG, 'Korba', 'Nagpur', 'Visakhapatnam'] },
  { title: 'Production Supervisor', category: 'Engineering', qualifications: ['Diploma in Mechanical Engineering', 'B.Tech (Production)'], ctcLpa: [3.5, 7], types: ['Permanent'], minExp: 2, maxExp: 10, femaleShare: 0.1, hubs: MFG },
  // Healthcare
  { title: 'Medical Officer (MBBS)', category: 'Healthcare', qualifications: ['MBBS', 'MBBS + MD'], ctcLpa: [9, 24], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 12, femaleShare: 0.45, hubs: [], local: true },
  { title: 'Staff Nurse', category: 'Healthcare', qualifications: ['B.Sc. Nursing', 'GNM (General Nursing & Midwifery)'], ctcLpa: [3, 6], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 10, femaleShare: 0.85, hubs: [], local: true },
  { title: 'Pharmacist', category: 'Healthcare', qualifications: ['B.Pharm', 'D.Pharm'], ctcLpa: [3, 6], types: ['Permanent'], minExp: 0, maxExp: 8, femaleShare: 0.45, hubs: [], local: true },
  { title: 'Lab Technician', category: 'Healthcare', qualifications: ['DMLT', 'B.Sc. MLT'], ctcLpa: [2.4, 4.5], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 8, femaleShare: 0.5, hubs: [], local: true },
  { title: 'Physiotherapist', category: 'Healthcare', qualifications: ['BPT', 'MPT'], ctcLpa: [3, 7], types: ['Permanent'], minExp: 0, maxExp: 8, femaleShare: 0.55, hubs: METRO },
  // Education
  { title: 'School Teacher', category: 'Education', qualifications: ['B.Ed + B.A.', 'B.Ed + B.Sc.', 'D.El.Ed'], ctcLpa: [3, 7], types: ['Permanent', 'Fixed-term'], minExp: 0, maxExp: 15, femaleShare: 0.7, hubs: [], local: true },
  { title: 'Assistant Professor', category: 'Education', qualifications: ['M.Tech + NET', 'Ph.D.', 'M.A. + NET'], ctcLpa: [6, 12], types: ['Permanent', 'Fixed-term'], minExp: 1, maxExp: 10, femaleShare: 0.45, hubs: ['Kota', 'Pune', 'Chennai', 'Bengaluru', 'Bhopal', 'Lucknow', 'Coimbatore', 'Kolkata', 'Vellore'] },
  { title: 'Online Tutor', category: 'Education', qualifications: ['B.Sc.', 'B.Tech', 'M.A.'], ctcLpa: [2.5, 6], types: ['Contract', 'Fixed-term'], minExp: 0, maxExp: 6, femaleShare: 0.6, hubs: [], local: true },
  // Finance & Banking
  { title: 'Chartered Accountant', category: 'Finance & Banking', qualifications: ['CA'], ctcLpa: [8, 20], types: ['Permanent'], minExp: 0, maxExp: 8, femaleShare: 0.35, hubs: METRO },
  { title: 'Accountant', category: 'Finance & Banking', qualifications: ['B.Com', 'M.Com', 'CA Intermediate'], ctcLpa: [3.5, 7], types: ['Permanent'], minExp: 1, maxExp: 8, femaleShare: 0.4, hubs: [], local: true },
  { title: 'Bank Relationship Manager', category: 'Finance & Banking', qualifications: ['MBA (Finance)', 'B.Com'], ctcLpa: [4, 9], types: ['Permanent'], minExp: 1, maxExp: 7, femaleShare: 0.4, hubs: [], local: true },
  { title: 'Loan Officer', category: 'Finance & Banking', qualifications: ['B.Com', 'BBA'], ctcLpa: [3, 6], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 5, femaleShare: 0.3, hubs: [], local: true },
  { title: 'Financial Analyst', category: 'Finance & Banking', qualifications: ['MBA (Finance)', 'CFA Level 2'], ctcLpa: [6, 14], types: ['Permanent'], minExp: 1, maxExp: 6, femaleShare: 0.35, hubs: ['Mumbai', 'Bengaluru', 'Gurugram', 'Hyderabad', 'Pune'] },
  // Business & Management
  { title: 'Product Manager', category: 'Business & Management', qualifications: ['B.Tech + MBA', 'MBA'], ctcLpa: [18, 40], types: ['Permanent'], minExp: 3, maxExp: 10, femaleShare: 0.35, hubs: ['Bengaluru', 'Gurugram', 'Mumbai', 'Hyderabad', 'Pune'] },
  { title: 'Business Analyst', category: 'Business & Management', qualifications: ['MBA', 'B.Tech'], ctcLpa: [6, 15], types: ['Permanent'], minExp: 1, maxExp: 6, femaleShare: 0.4, hubs: TECH_HUBS.slice(0, 8) },
  { title: 'HR Executive', category: 'Business & Management', qualifications: ['MBA (HR)', 'BBA'], ctcLpa: [3.5, 7], types: ['Permanent'], minExp: 1, maxExp: 6, femaleShare: 0.6, hubs: [] },
  { title: 'Operations Manager', category: 'Business & Management', qualifications: ['MBA (Operations)', 'B.Tech'], ctcLpa: [8, 18], types: ['Permanent'], minExp: 4, maxExp: 12, femaleShare: 0.25, hubs: METRO },
  // Sales & Marketing
  { title: 'Sales Executive', category: 'Sales & Marketing', qualifications: ['B.Com', 'BBA', 'B.A.'], ctcLpa: [3, 6], types: ['Permanent', 'Fixed-term'], minExp: 0, maxExp: 4, femaleShare: 0.3, hubs: [], local: true },
  { title: 'Key Account Manager', category: 'Sales & Marketing', qualifications: ['MBA (Marketing)', 'BBA'], ctcLpa: [8, 16], types: ['Permanent'], minExp: 3, maxExp: 8, femaleShare: 0.3, hubs: METRO },
  { title: 'Digital Marketing Executive', category: 'Sales & Marketing', qualifications: ['BBA', 'B.A. (Mass Communication)', 'MBA (Marketing)'], ctcLpa: [3.5, 8], types: ['Permanent'], minExp: 0, maxExp: 4, femaleShare: 0.5, hubs: [...METRO, 'Jaipur', 'Indore', 'Kochi'] },
  { title: 'Field Sales Officer', category: 'Sales & Marketing', qualifications: ['12th pass (HSC)', 'B.A.', 'B.Com'], ctcLpa: [2.5, 4.5], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 5, femaleShare: 0.15, hubs: [], local: true },
  // Creative & Media
  { title: 'Graphic Designer', category: 'Creative & Media', qualifications: ['B.F.A.', 'Diploma in Graphic Design'], ctcLpa: [3, 8], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 6, femaleShare: 0.5, hubs: [...METRO, 'Jaipur', 'Kochi', 'Chandigarh'] },
  { title: 'Content Writer', category: 'Creative & Media', qualifications: ['B.A. (English)', 'M.A. (Journalism)'], ctcLpa: [3, 7], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 5, femaleShare: 0.55, hubs: [], local: true },
  { title: 'Video Editor', category: 'Creative & Media', qualifications: ['Diploma in Film Editing', 'B.Sc. (Animation)'], ctcLpa: [3, 8], types: ['Contract', 'Permanent'], minExp: 0, maxExp: 6, femaleShare: 0.3, hubs: ['Mumbai', 'Hyderabad', 'Chennai', 'Kolkata', 'Bengaluru'] },
  { title: 'Journalist', category: 'Creative & Media', qualifications: ['M.A. (Journalism)', 'PG Diploma in Mass Communication'], ctcLpa: [3.5, 9], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 8, femaleShare: 0.45, hubs: ['New Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Thiruvananthapuram', 'Guwahati', 'Bhopal'] },
  // Legal & Compliance
  { title: 'Legal Associate', category: 'Legal & Compliance', qualifications: ['LL.B.', 'B.A. LL.B. (Hons)'], ctcLpa: [5, 12], types: ['Permanent'], minExp: 0, maxExp: 6, femaleShare: 0.45, hubs: ['New Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Kolkata', 'Chandigarh', 'Prayagraj'] },
  { title: 'Company Secretary', category: 'Legal & Compliance', qualifications: ['CS (ICSI)', 'CS + LL.B.'], ctcLpa: [5, 12], types: ['Permanent'], minExp: 0, maxExp: 8, femaleShare: 0.5, hubs: METRO },
  // Hospitality & Retail
  { title: 'Chef', category: 'Hospitality & Retail', qualifications: ['Diploma in Hotel Management', 'Craft Course in Food Production'], ctcLpa: [3, 7], types: ['Permanent', 'Contract'], minExp: 1, maxExp: 10, femaleShare: 0.15, hubs: [...TOURISM, 'Mumbai', 'Bengaluru', 'New Delhi'] },
  { title: 'Front Office Associate', category: 'Hospitality & Retail', qualifications: ['Diploma in Hotel Management', 'B.A.'], ctcLpa: [2.6, 4.5], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 5, femaleShare: 0.55, hubs: TOURISM },
  { title: 'Retail Store Manager', category: 'Hospitality & Retail', qualifications: ['BBA', 'B.Com'], ctcLpa: [4, 9], types: ['Permanent'], minExp: 3, maxExp: 10, femaleShare: 0.3, hubs: [], local: true },
  { title: 'Customer Support Associate', category: 'Hospitality & Retail', qualifications: ['12th pass (HSC)', 'B.A.', 'B.Com'], ctcLpa: [2.6, 4.2], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 3, femaleShare: 0.45, hubs: ['Noida', 'Gurugram', 'Hyderabad', 'Bengaluru', 'Kolkata', 'Mohali', 'Jaipur', 'Indore', 'Bhubaneswar', 'Coimbatore'] },
  // Skilled Trades & Construction
  { title: 'Electrician', category: 'Skilled Trades & Construction', qualifications: ['ITI (Electrician)'], ctcLpa: [2.2, 4], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 12, femaleShare: 0.02, hubs: [], local: true },
  { title: 'Plumber', category: 'Skilled Trades & Construction', qualifications: ['ITI (Plumber)', '10th pass (SSC)'], ctcLpa: [2, 3.6], types: ['Contract'], minExp: 0, maxExp: 12, femaleShare: 0, hubs: [], local: true },
  { title: 'Welder', category: 'Skilled Trades & Construction', qualifications: ['ITI (Welder)'], ctcLpa: [2.2, 4], types: ['Permanent', 'Contract'], minExp: 0, maxExp: 12, femaleShare: 0.02, hubs: MFG },
  { title: 'CNC Machine Operator', category: 'Skilled Trades & Construction', qualifications: ['ITI (Machinist)', 'Diploma in Mechanical Engineering'], ctcLpa: [2.4, 4.2], types: ['Permanent'], minExp: 0, maxExp: 10, femaleShare: 0.05, hubs: MFG },
  { title: 'Construction Site Supervisor', category: 'Skilled Trades & Construction', qualifications: ['Diploma in Civil Engineering', 'ITI + experience'], ctcLpa: [3, 6], types: ['Fixed-term', 'Contract'], minExp: 3, maxExp: 15, femaleShare: 0.05, hubs: [...METRO, 'Lucknow', 'Patna', 'Guwahati', 'Bhubaneswar'] },
  // Logistics & Transport
  { title: 'Delivery Executive', category: 'Logistics & Transport', qualifications: ['10th pass (SSC)', '12th pass (HSC)'], ctcLpa: [2, 3.2], types: ['Contract'], minExp: 0, maxExp: 5, femaleShare: 0.05, hubs: METRO },
  { title: 'Heavy Vehicle Driver', category: 'Logistics & Transport', qualifications: ['8th pass + HMV licence', '10th pass + HMV licence'], ctcLpa: [2.4, 4], types: ['Permanent', 'Contract'], minExp: 2, maxExp: 15, femaleShare: 0, hubs: ['Ludhiana', 'Nagpur', 'Jaipur', 'Ahmedabad', 'Chennai', 'Kolkata', 'Guwahati', 'Indore'] },
  { title: 'Warehouse Associate', category: 'Logistics & Transport', qualifications: ['10th pass (SSC)', '12th pass (HSC)'], ctcLpa: [2.1, 2.5], types: ['Contract', 'Fixed-term'], minExp: 0, maxExp: 5, femaleShare: 0.2, hubs: ['Thane', 'Gurugram', 'Bengaluru', 'Hyderabad', 'Kolkata', 'Chennai', 'Ahmedabad', 'Pune'] },
  // Agriculture
  { title: 'Agronomist', category: 'Agriculture', qualifications: ['B.Sc. (Agriculture)', 'M.Sc. (Agronomy)'], ctcLpa: [3.5, 7], types: ['Permanent'], minExp: 0, maxExp: 10, femaleShare: 0.25, hubs: ['Ludhiana', 'Bathinda', 'Indore', 'Nashik', 'Guntur', 'Karnal', 'Hisar', 'Coimbatore'] },
  { title: 'Dairy Farm Supervisor', category: 'Agriculture', qualifications: ['Diploma in Dairy Technology', 'B.V.Sc.'], ctcLpa: [2.4, 4.5], types: ['Permanent', 'Contract'], minExp: 1, maxExp: 10, femaleShare: 0.15, hubs: ['Karnal', 'Rajkot', 'Ludhiana', 'Bathinda', 'Thrissur', 'Jaipur'] },
  // Students & Trainees
  { title: 'Software Engineering Intern', category: 'Students & Trainees', qualifications: ['B.Tech (final year)', 'MCA (final year)'], ctcLpa: [2.4, 4.8], types: ['Intern'], minExp: 0, maxExp: 0, femaleShare: 0.4, hubs: TECH_HUBS },
  { title: 'Finance Intern', category: 'Students & Trainees', qualifications: ['B.Com (final year)', 'MBA (first year)'], ctcLpa: [1.8, 3], types: ['Intern'], minExp: 0, maxExp: 0, femaleShare: 0.45, hubs: METRO },
  { title: 'Marketing Intern', category: 'Students & Trainees', qualifications: ['BBA (final year)', 'MBA (first year)'], ctcLpa: [1.8, 3], types: ['Intern'], minExp: 0, maxExp: 0, femaleShare: 0.5, hubs: METRO },
  { title: 'Graduate Engineer Trainee', category: 'Students & Trainees', qualifications: ['B.Tech (Mechanical)', 'B.Tech (Electrical)', 'B.Tech (Civil)'], ctcLpa: [3.5, 6], types: ['Fixed-term'], minExp: 0, maxExp: 0, femaleShare: 0.2, hubs: MFG },
  { title: 'Management Trainee', category: 'Students & Trainees', qualifications: ['MBA', 'PGDM'], ctcLpa: [6, 12], types: ['Fixed-term'], minExp: 0, maxExp: 0, femaleShare: 0.4, hubs: METRO },
  { title: 'ITI Apprentice', category: 'Students & Trainees', qualifications: ['ITI (Fitter)', 'ITI (Electrician)', 'ITI (Welder)'], ctcLpa: [1.2, 1.8], types: ['Apprentice'], minExp: 0, maxExp: 0, femaleShare: 0.05, hubs: MFG },
];

/** Workplaces for occupations without specific hubs that are not local */
export const DEFAULT_WORKPLACES = [...METRO, 'Jaipur', 'Lucknow', 'Kochi', 'Chandigarh', 'Indore', 'Bhubaneswar', 'Guwahati', 'Coimbatore', 'Nagpur', 'Visakhapatnam'];

/** Overseas job sectors → occupation category, so both modes can be compared */
export const SECTOR_TO_CATEGORY: Record<string, OccupationCategory> = {
  'Construction & Infrastructure': 'Skilled Trades & Construction',
  'Oil & Gas': 'Skilled Trades & Construction',
  'Manufacturing': 'Skilled Trades & Construction',
  'Facility Management': 'Hospitality & Retail',
  'Healthcare': 'Healthcare',
  'Hospitality': 'Hospitality & Retail',
  'Logistics & Transport': 'Logistics & Transport',
  'Information Technology': 'Technology',
  'Education': 'Education',
  'Finance': 'Finance & Banking',
  'Engineering': 'Engineering',
  'Sales': 'Sales & Marketing',
};
