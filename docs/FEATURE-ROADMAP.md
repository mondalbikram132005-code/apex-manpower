# Feature Roadmap — 100 features

Status as of 25 November 2026. **32 done · 68 to do.**
✅ = built and tested · ☐ = not built yet

Features are grouped into 10 areas of 10. Pick a batch (for example "Batch 1" at the end) and it can be built and tested properly, rather than all 100 at once.

---

## A. Candidate registration & self-service

| # | Feature | Status |
|---|---|---|
| 1 | 6-step registration form with progress kept between steps | ✅ |
| 2 | Indian ID checks: PAN, Aadhaar checksum, mobile, PIN, IFSC, UAN, passport, Voter ID | ✅ |
| 3 | Privacy: Aadhaar and bank account stored masked; full numbers never saved | ✅ |
| 4 | Handwritten e-signature on phone or computer | ✅ |
| 5 | Status lookup by reference + passport / PAN / email | ✅ |
| 6 | Correction and resubmission with a new signature | ✅ |
| 7 | Whole website in Hindi and regional languages (today only the notice language is recorded) | ☐ |
| 8 | Re-upload documents inside the correction form | ☐ |
| 9 | Printable / downloadable application receipt (PDF) for the candidate | ☐ |
| 10 | Mobile and email verification by one-time code (mock) | ☐ |

## B. Sign-in, roles & security

| # | Feature | Status |
|---|---|---|
| 11 | Two portals: Administrator Login → Admin Console, Staff Login → Staff Workspace | ✅ |
| 12 | Five roles with permissions enforced in the data layer | ✅ |
| 13 | Staff & Roles: add, change role, suspend, reset password | ✅ |
| 14 | Hashed passwords; change own password | ✅ |
| 15 | Suspended accounts refused at sign-in | ✅ |
| 16 | Two-factor sign-in for administrators (mock authenticator code) | ☐ |
| 17 | Automatic sign-out after inactivity | ☐ |
| 18 | Lock an account for 15 minutes after 5 wrong passwords | ☐ |
| 19 | Branch-based access (staff see only their branch's candidates) | ☐ |
| 20 | "Sign out of all devices" and active-session list | ☐ |

## C. Review workflow

| # | Feature | Status |
|---|---|---|
| 21 | Approve / reject / request correction, each with history | ✅ |
| 22 | Field-level change history when staff edit a record | ✅ |
| 23 | My Work review queue, oldest first | ✅ |
| 24 | Assign an application to a specific reviewer | ☐ |
| 25 | Bulk actions (approve or request correction for many at once) | ☐ |
| 26 | Per-document checklist: mark each document verified / rejected with a reason | ☐ |
| 27 | Internal staff notes on an application (not visible to the candidate) | ☐ |
| 28 | Time limits and overdue alerts on applications | ☐ |
| 29 | Maker–checker: two people must approve high-risk cases | ☐ |
| 30 | Duplicate detection (same PAN, passport, mobile or email) | ☐ |

## D. Overseas recruitment (agency mode)

| # | Feature | Status |
|---|---|---|
| 31 | ECR / ECNR, emigration clearance and PBBY insurance tracking | ✅ |
| 32 | Service charge capped under the Emigration Rules, with GST receipt | ✅ |
| 33 | Demand letters / job orders from foreign employers with vacancy counts | ☐ |
| 34 | Interview and trade-test scheduling | ☐ |
| 35 | Medical examination appointment tracking | ☐ |
| 36 | Visa and air-ticket tracking pipeline | ☐ |
| 37 | Pre-departure orientation checklist | ☐ |
| 38 | Automatic check against the minimum referral wage per country and job | ☐ |
| 39 | Welfare check-ins with deployed workers | ☐ |
| 40 | Passport custody register (received / returned, signed) | ☐ |

## E. India hiring / onboarding (company mode)

| # | Feature | Status |
|---|---|---|
| 41 | Joining form: CTC, work location, PF / ESI, tax regime, previous employer | ✅ |
| 42 | Background-check status per employee | ✅ |
| 43 | Offer-letter generator | ☐ |
| 44 | Appointment-letter generator (required by the OSH Code) | ☐ |
| 45 | EPF Form 11 and nomination (Form 2) as PDFs | ☐ |
| 46 | Income-tax declaration (Form 12BB) | ☐ |
| 47 | Asset allocation: laptop, ID card, access card | ☐ |
| 48 | Probation-end reminders and confirmation letters | ☐ |
| 49 | Exit checklist and full-and-final settlement within 2 working days | ☐ |
| 50 | POSH, code-of-conduct and policy acknowledgement tracking | ☐ |

## F. Agreements & documents

| # | Feature | Status |
|---|---|---|
| 51 | Versioned agreements per business mode; published text can't be edited | ✅ |
| 52 | Sample document previews drawn on demand (keeps the database small) | ✅ |
| 53 | Side-by-side comparison of two agreement versions | ☐ |
| 54 | Acceptance report: who accepted which version, and when | ☐ |
| 55 | Expiry reminders for passports and medical certificates | ☐ |
| 56 | Aadhaar eSign / digital-signature-certificate flow (mock) | ☐ |
| 57 | Download all documents of a candidate as one ZIP | ☐ |
| 58 | "For verification only" watermark on document previews | ☐ |
| 59 | Document template library (letters, forms) | ☐ |
| 60 | Agreement translations (Hindi and others) linked to each version | ☐ |

## G. Data protection (DPDP Act)

| # | Feature | Status |
|---|---|---|
| 61 | Consent records with the notice language | ✅ |
| 62 | Data-rights requests and grievances, with assignment and deadlines | ✅ |
| 63 | Retention date on every record | ✅ |
| 64 | Append-only audit log | ✅ |
| 65 | Candidate self-service "download my data" | ☐ |
| 66 | Automatic erasure after the retention date | ☐ |
| 67 | Candidate can withdraw consent online | ☐ |
| 68 | Security-incident register with the 6-hour CERT-In reporting timer | ☐ |
| 69 | Data-sharing log: what was shared with which employer, and when | ☐ |
| 70 | Public page with Grievance Officer / DPO contact details | ☐ |

## H. Reports & analytics

| # | Feature | Status |
|---|---|---|
| 71 | Dashboard totals by status | ✅ |
| 72 | Team performance (actions per person, last 30 days) | ✅ |
| 73 | Where people come from: breakdown by state / UT | ✅ |
| 74 | What they do: occupation groups and background | ✅ |
| 75 | Filters by state, occupation and background; CSV export with location columns | ✅ |
| 76 | Monthly trend chart (applications per month) | ☐ |
| 77 | Funnel: submitted → approved → deployed / joined | ☐ |
| 78 | Destination-country and work-location reports | ☐ |
| 79 | Average time to decision per reviewer | ☐ |
| 80 | Scheduled weekly report by email (mock) | ☐ |

## I. Communication

| # | Feature | Status |
|---|---|---|
| 81 | In-app notifications for staff | ☐ |
| 82 | Email / SMS templates for status changes (mock outbox) | ☐ |
| 83 | WhatsApp-style message log (mock) | ☐ |
| 84 | Message thread between a candidate and staff | ☐ |
| 85 | Announcement banner on the website | ☐ |
| 86 | Interview invitation with calendar file (.ics) | ☐ |
| 87 | Automatic reminder for corrections not yet made | ☐ |
| 88 | Bulk message to a filtered group of candidates | ☐ |
| 89 | Message templates in regional languages | ☐ |
| 90 | Delivery status for each message (mock) | ☐ |

## J. Platform & quality

| # | Feature | Status |
|---|---|---|
| 91 | Two business modes: overseas agency and India hiring | ✅ |
| 92 | Local mock database with download and reset | ✅ |
| 93 | Professional responsive design (Ledger theme) | ✅ |
| 94 | Dark mode | ☐ |
| 95 | Accessibility review and fixes (WCAG / GIGW) | ☐ |
| 96 | Automated tests (unit and end-to-end) | ☐ |
| 97 | Import candidates from CSV / Excel | ☐ |
| 98 | Real backend and database for going live | ☐ |
| 99 | Installable mobile app that works offline (PWA) | ☐ |
| 100 | Several companies / agencies in one installation | ☐ |

---

## Suggested batches

| Batch | Features | Why first |
|---|---|---|
| **1 — Reviewer power tools** | 24, 25, 26, 27, 30 | Biggest time-saver for staff with 2,000 records |
| **2 — Letters & forms** | 9, 43, 44, 45, 46 | Paperwork every hire needs |
| **3 — Security hardening** | 16, 17, 18, 20 | Needed before any real use |
| **4 — Reports** | 76, 77, 78, 79 | Management visibility |
| **5 — Overseas pipeline** | 33, 34, 35, 36, 38 | Core agency operations after approval |
| **6 — DPDP self-service** | 65, 66, 67, 69, 70 | Legal obligations as the DPDP Rules phase in |
