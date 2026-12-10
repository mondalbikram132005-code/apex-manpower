/**
 * Indian identity-number formats and validators.
 *
 * Used by the sample-data generator (every generated number passes these)
 * and available to forms. Formats only: passing a check does not mean the
 * number exists or belongs to the person.
 */

// ---------- Aadhaar (12 digits, Verhoeff checksum, cannot start with 0 or 1) ----------

const V_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const V_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const V_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

/** Verhoeff check digit for a string of digits */
export function verhoeffCheckDigit(digits: string): number {
  let c = 0;
  const rev = digits.split('').reverse().map(Number);
  for (let i = 0; i < rev.length; i++) c = V_D[c][V_P[(i + 1) % 8][rev[i]]];
  return V_INV[c];
}

export function isValidAadhaar(value: string): boolean {
  const d = value.replace(/\s/g, '');
  if (!/^[2-9]\d{11}$/.test(d)) return false;
  let c = 0;
  const rev = d.split('').reverse().map(Number);
  for (let i = 0; i < rev.length; i++) c = V_D[c][V_P[i % 8][rev[i]]];
  return c === 0;
}

/** Only the last 4 digits may be kept (UIDAI masking norms). */
export const maskAadhaar = (value: string) => `XXXX XXXX ${value.replace(/\s/g, '').slice(-4)}`;
export const isMaskedAadhaar = (value: string) => /^XXXX XXXX \d{4}$/.test(value);

// ---------- Other identifiers ----------

/** PAN: AAAAA9999A. 4th letter is the holder type (P = individual). */
export const isValidPan = (v: string) => /^[A-Z]{3}[ABCFGHLJPT][A-Z]\d{4}[A-Z]$/.test(v);
/** Individual's PAN: 4th letter P and 5th letter = first letter of surname. */
export const isPanForPerson = (pan: string, surname: string) =>
  isValidPan(pan) && pan[3] === 'P' && pan[4] === surname.trim()[0]?.toUpperCase();

export const isValidIndianMobile = (v: string) => /^(\+91[\s-]?)?[6-9]\d{4}\s?\d{5}$/.test(v.trim());
export const isValidPinCode = (v: string) => /^[1-9]\d{5}$/.test(v);
export const isValidIfsc = (v: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v);
export const isValidUan = (v: string) => /^\d{12}$/.test(v);
export const isValidEsicIp = (v: string) => /^\d{10}$/.test(v);
/** Indian passport number: one letter followed by 7 digits (first digit non-zero) */
export const isValidIndianPassport = (v: string) => /^[A-Z][1-9]\d{6}$/.test(v);
export const isValidVoterId = (v: string) => /^[A-Z]{3}\d{7}$/.test(v);
/** GSTIN: 2-digit state code + PAN + entity no. + Z + check character */
export const isValidGstin = (v: string) => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v);

/** +91 98200 55431 */
export const formatIndianMobile = (tenDigits: string) => `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`;

/** Masks all but the last 4 characters, e.g. bank account numbers */
export const maskTail = (v: string, keep = 4) => 'X'.repeat(Math.max(0, v.length - keep)) + v.slice(-keep);

// ---------- States & union territories ----------

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
] as const;

export const INDIAN_UNION_TERRITORIES = [
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi',
  'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
] as const;

export const ALL_STATES_AND_UTS = [...INDIAN_STATES, ...INDIAN_UNION_TERRITORIES];
