<div align="center">

# Apex Onboarding & Compliance Portal

**Employee registration, compliance agreements, handwritten e-signatures and approvals —<br/>for Indian overseas recruitment agencies and for companies & startups hiring in India.**

![React](https://img.shields.io/badge/React-19-1f5c41?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-1f5c41?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-1f5c41?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-1f5c41?logo=tailwindcss&logoColor=white)
![Backend](https://img.shields.io/badge/backend-none_(local_mock_DB)-a6772c)
![Status](https://img.shields.io/badge/status-prototype-a6772c)
![Sample data](https://img.shields.io/badge/sample_data-2,000_people-a6772c)

[Features](#-features) ·
[Screenshots](#-screenshots) ·
[Quick start](#-quick-start) ·
[Sign-in & roles](#-sign-in--roles) ·
[Architecture](#-architecture) ·
[Roadmap](#-roadmap)

<br/>

<img src="docs/screenshots/admin-dashboard.png" alt="Admin Console dashboard showing application totals, people by state and occupation groups" width="900"/>

</div>

---

<details>
<summary><b>Table of contents</b></summary>

1. [About](#-about)
2. [Screenshots](#-screenshots)
3. [Tech stack](#-tech-stack)
4. [Two business modes](#-two-business-modes)
5. [Features](#-features)
6. [Quick start](#-quick-start)
7. [Sign-in & roles](#-sign-in--roles)
8. [Using the portal](#-using-the-portal)
9. [Project structure](#-project-structure)
10. [Architecture](#-architecture)
11. [Data model & sample data](#-data-model--sample-data)
12. [Indian formats & compliance coverage](#-indian-formats--compliance-coverage)
13. [Design system, navigation & shortcuts](#-design-system-navigation--shortcuts)
14. [Scripts](#-scripts)
15. [Building & deploying](#-building--deploying)
16. [Security notes & limitations](#-security-notes--limitations)
17. [Roadmap](#-roadmap)
18. [Contributing](#-contributing)
19. [Credits & licence](#-credits--licence)

</details>

---

## 📌 About

This is a complete, working **front-end prototype** of an onboarding and compliance system:

- **Candidates / new joiners** register online in six steps, upload documents, read the current agreement, give data-protection consent and **sign by hand** on a phone or computer. They can check their status later and fix anything the reviewer asks for — without creating an account.
- **Staff** review applications from their own **Staff Workspace**: verify documents, request corrections, approve or reject, handle data-rights requests and grievances.
- **Administrators** run the **Admin Console**: company-wide dashboard, team performance, staff accounts and roles, agreement publishing, company settings and the full audit trail.

Everything runs **in the browser with no server and no external services** — no Firebase, no third-party sign-in, no AI APIs. Data lives in a local database (IndexedDB) that is created on first visit with realistic **Indian sample data: 2,000 people from all 28 states and 8 union territories**.

> **Who is this for?** Teams evaluating or demonstrating an onboarding workflow, and developers who want a solid, well-structured starting point before connecting a real backend.

---

## 📸 Screenshots

| Public home page | 6-step candidate registration |
|---|---|
| <img src="docs/screenshots/landing.png" alt="Public landing page" width="440"/> | <img src="docs/screenshots/registration.png" alt="Candidate registration form, step 1 of 6" width="440"/> |
| **Candidates list (Admin Console)** | **Application dossier with e-signature** |
| <img src="docs/screenshots/candidates.png" alt="Searchable, filterable candidates list" width="440"/> | <img src="docs/screenshots/application-detail.png" alt="Application detail with approve / reject actions and captured signature" width="440"/> |

<sub>All names, numbers and documents shown are generated sample data.</sub>

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| UI | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) |
| Build & dev server | [Vite 8](https://vite.dev) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) with a custom "Ledger" theme · [IBM Plex](https://www.ibm.com/plex/) fonts |
| Routing | [React Router 7](https://reactrouter.com) (lazy-loaded pages) |
| Icons | [lucide-react](https://lucide.dev) |
| Signatures | [signature_pad](https://github.com/szimek/signature_pad) |
| Data | IndexedDB mock database in the browser (no backend) |
| Auth | PBKDF2-SHA256 password hashing via the Web Crypto API |

---

## 🧭 Two business modes

Switch in **Admin Console → Company Settings → Business mode** (Super Admin). The public website, registration form, document checklist, agreement and candidate lists all follow the selected mode. Records of the other mode are kept and come back when you switch again.

| | **Overseas Recruitment Agency** | **Company / Startup (India hiring)** |
|---|---|---|
| Who registers | Candidates going to work abroad | New employees joining in India |
| Identity | Passport with **ECR / ECNR**, optional PAN / Aadhaar / Voter ID | **PAN (required)**, optional Aadhaar / passport |
| Job details | Destination country, foreign employer, salary in local currency | Designation, work location, employment type, joining date, **annual CTC (₹)** |
| Statutory | eMigrate reference, emigration clearance, **PBBY** insurance, capped service charge | **PF (Form 11 history, UAN)**, ESI, income-tax regime, previous employer, background check |
| Documents | Passport pages, photo, certificates, medical, PAN, bank | PAN card, photo, address proof, degree, cancelled cheque, relieving letter, payslips |
| Agreement | Overseas Employment Recruitment & Compliance Agreement | Appointment Terms & Company Policies |
| Reference numbers | `APP-2026-NNNNN` | `EMP-2026-NNNNN` |
| Status lookup uses | Reference + passport number or email | Reference + PAN or email |

---

## ✨ Features

### Candidate / new-joiner side (public website)

- **6-step registration** — personal & ID, contact & address, employment / joining, documents, agreement & consent, signature. Progress is kept between steps.
- **Indian validation** — PAN, Aadhaar (Verhoeff checksum), mobile (+91, starts 6–9), PIN code, IFSC, UAN, ESIC, passport, Voter ID; age 18+; passport validity ≥ 6 months for overseas jobs.
- **Privacy by design** — Aadhaar is reduced to `XXXX XXXX 1234` before saving; bank account numbers are stored masked and never written to the saved draft.
- **Structured Indian address** — house / street, landmark, city, district, state / UT dropdown, PIN; "same as present address".
- **DPDP Act consent** with a choice of 13 notice languages, plus a truthfulness declaration.
- **Handwritten e-signature** on touch, stylus, trackpad or mouse; stored as an image and tied to the exact agreement version.
- **Status lookup & correction loop** — see the reviewer's notes, correct details, optionally sign again, resubmit.
- **Confirmation page** with reference number and print option.

### Staff Workspace (`/staff`)

- **My Work** — review queue (oldest first), items waiting on candidates, requests assigned to me, my actions in the last 30 days.
- **Candidates** — search by name, reference, phone, passport / PAN, city, district or PIN; filter by status, **state / UT**, **occupation group** and **background**; sort and paginate. Filters live in the address so Back returns to the same view.
- **Application dossier** — identity, address, family, statutory & bank details, overseas placement or joining details, documents (with previews), signature, agreement snapshot and full history.
- **Actions by role** — approve / reject, request corrections, edit details with a logged reason.
- **Agreements** — view versions; compliance officers can draft new versions.
- **Requests & grievances** — take, start and close data-rights requests and complaints; overdue highlighting.
- **Activity log** — everything I have done.

### Admin Console (`/admin`)

- **Dashboard** — totals by status, **where people come from** (by state), **what they do** (occupation groups, background) with click-through to filtered lists, and **team performance** per person.
- **Staff & Roles** — add accounts, change roles, suspend / re-activate, reset passwords; permission matrix.
- **Agreements** — draft, preview and **publish** versions (published text can never be edited).
- **Requests & grievances** — see everything, assign to staff.
- **Audit log** — every action by everyone, append-only, CSV export.
- **Company Settings** — business mode, company profile (RA licence, GSTIN, CIN), document checklist, **download / reset the local database**.

### Throughout the app

- **Two sign-in portals with position selection** — choose Administrator or Staff, select your position, then sign in.
- **Role-based permissions enforced in the data layer**, not just by hiding buttons.
- **Quick search (Ctrl / ⌘ + K)** for pages and people, **keyboard shortcuts** (`G` then a letter), shortcut help (`?`).
- **History-aware Back** that restores filters, page and scroll position.
- **Fast navigation** — every page is loaded on demand and pre-fetched on hover or when the browser is idle; the frame never jumps.
- **Professional "Ledger" design** — warm paper, ink, pine green and brass; serif headings; responsive down to phone width.

---

## 🚀 Quick start

### Requirements

- **Node.js 20.19+** (or 22.12+) — required by Vite 8
- **npm** (comes with Node) or **[Bun](https://bun.sh)** (the repo includes `bun.lock`)
- A modern browser (Chrome, Edge, Firefox, Safari)

### Install and run

```bash
# 1. Get the code
git clone https://github.com/<your-username>/<your-repo>.git apex-onboarding-portal
cd apex-onboarding-portal

# 2. Install dependencies (choose one)
npm install
# bun install

# 3. Start the development server
npm run dev
# bun run dev
```

Open **http://localhost:3000**. On the first visit the browser creates the local database with the sample data (takes under a second).

No `.env` file, API keys or accounts are needed. `.env.example` only documents one optional development flag.

### First things to try

1. **Home page** → *Begin registration* → fill the six steps → submit → note the reference number.
2. **Check status** with that reference and your passport number (or PAN in India-hiring mode).
3. **Staff sign in** (top right) → choose **Staff Login** → select **Compliance Officer** → sign in → open your application from *My Work* → approve it.
4. **Administrator Login** → **Super Admin** → *Company Settings* → switch the **business mode** and watch the whole site change.

---

## 🔐 Sign-in & roles

### Sign-in flow

```
Staff sign in  →  /login
                   ├─ 1. Choose:  Administrator Login  |  Staff Login
                   ├─ 2. Select your position (e.g. Compliance Officer)
                   └─ 3. Continue  →  /staff/login?role=compliance_officer  →  enter username + password
```

- **Username** = the part of the work email before `@` (the full email also works).
- Signing in through the wrong portal, or with a position that does not match the account, is refused with a clear message.
- Suspended accounts cannot sign in. Wrong passwords always get the same generic message.

### Demo accounts

The sample database contains **8 accounts covering all five roles** (one suspended, for testing).

> **Passwords are intentionally not published here or on the login pages.**
> - Your team: use the private document `credentials/Login-Credentials-and-Test-Data.pdf` (the `credentials/` folder is git-ignored and never committed).
> - Developers: the accounts are defined in [`src/mock/seed/index.ts`](src/mock/seed/index.ts) (`ADMIN_SEED`).
> - Change every password before any real use: *My Profile → Change password*, or *Staff & Roles → Reset password*.

### Roles and permissions

| Permission | Super Admin | Operations Admin | Compliance Officer | Recruitment Executive | Auditor |
|---|:-:|:-:|:-:|:-:|:-:|
| Sign-in portal | Admin | Admin | Staff | Staff | Staff |
| View candidates & applications | ✓ | ✓ | ✓ | ✓ | ✓ |
| Export candidate list (CSV) | ✓ | ✓ | – | – | – |
| Approve / reject | ✓ | ✓ | ✓ | – | – |
| Request corrections | ✓ | ✓ | ✓ | ✓ | – |
| Edit candidate details | ✓ | ✓ | – | ✓ | – |
| Draft agreements | ✓ | ✓ | ✓ | – | – |
| Publish agreements | ✓ | ✓ | – | – | – |
| Handle requests & grievances | ✓ | ✓ | ✓ | ✓ | – |
| See everyone's audit log | ✓ | ✓ | – | – | ✓ |
| Manage staff accounts | ✓ | staff roles only | – | – | – |
| Company settings & business mode | ✓ | – | – | – | – |
| Download / reset database | ✓ | – | – | – | – |

Defined once in [`src/lib/access.ts`](src/lib/access.ts) and checked in [`src/services/db.ts`](src/services/db.ts) for every action.

---

## 🖥 Using the portal

### Public pages

| Page | Path | Purpose |
|---|---|---|
| Home | `/` | What the service is; changes with the business mode |
| Registration | `/register` | Six-step form |
| Confirmation | `/confirmation` | Reference number after submitting |
| Check status | `/status` | Status lookup and correction / resubmission |
| Compliance terms | `/compliance` | Current agreement and version history |
| Sign-in options | `/login` | Choose portal and position |

### Console pages

| Page | Admin Console | Staff Workspace |
|---|---|---|
| Home | `/admin` — Dashboard | `/staff` — My Work |
| Candidates | `/admin/employees` | `/staff/employees` |
| Application | `/admin/employees/:id` | `/staff/employees/:id` |
| Agreements | `/admin/compliance` | `/staff/compliance` |
| Requests & Grievances | `/admin/requests` | `/staff/requests` |
| Staff & Roles | `/admin/staff-accounts` | — |
| Audit / Activity Log | `/admin/audit-logs` | `/staff/audit-logs` (own entries) |
| Company Settings | `/admin/settings` | — |
| My Profile | `/admin/profile` | `/staff/profile` |

---

## 🗂 Project structure

<details>
<summary><b>Show the folder tree</b></summary>

```text
apex-onboarding-portal/
├── index.html                    # HTML shell, fonts (IBM Plex)
├── package.json                  # scripts and dependencies
├── vite.config.ts                # Vite + React + Tailwind
├── vercel.json                   # Vercel build, SPA fallback, caching headers
├── tsconfig.json
├── .env.example                  # no keys needed; optional dev flag only
├── docs/
│   ├── DESIGN-SYSTEM.md          # layout, navigation, icons, shortcuts, speed and a11y rules
│   ├── FEATURE-ROADMAP.md        # 100 features: done / to do, in batches
│   └── screenshots/              # images used in this README
├── credentials/                  # PRIVATE test-credentials PDF (git-ignored)
└── src/
    ├── main.tsx                  # entry point: mounts <App/>, loads styles
    ├── app/                      # application shell
    │   ├── App.tsx               #   providers + route table
    │   ├── ScrollManager.tsx     #   scroll to top / restore on Back
    │   └── routes/
    │       ├── lazyPages.ts      #   on-demand page loading + pre-fetching
    │       └── navDepth.ts       #   "is there an in-app page to go back to?"
    ├── layouts/
    │   ├── PublicLayout.tsx      # navbar + footer (public site); BareLayout for login pages
    │   └── ConsoleLayout.tsx     # sidebar, top bar, Back, quick search, shortcuts, route guard
    ├── pages/
    │   ├── public/               # Landing (+ landingCopy.ts), Register, Confirmation, StatusLookup, Compliance
    │   ├── auth/                 # LoginChooser (portal + position), PortalLoginPage
    │   └── console/              # Dashboard, StaffHome, Candidates, Application detail, Agreements,
    │                             # Requests, Staff & Roles, Audit log, Settings, Profile
    ├── components/
    │   ├── ui/                   # BackButton, PageHeader, IconButton/Kbd, PageSkeleton, StatusBadge, FormFields
    │   ├── layout/               # Navbar, Footer
    │   ├── console/              # CommandPalette, shortcuts, Breakdowns, TeamActivity, IndiaDetails
    │   └── signature/            # SignaturePad (signature_pad)
    ├── context/                  # AuthContext (sign-in session), SettingsContext (company settings)
    ├── hooks/                    # usePortal (current portal, base path, permission check)
    ├── services/
    │   └── db.ts                 # THE data API used by every page; enforces permissions & rules
    ├── lib/
    │   ├── access.ts             # roles, portals, permissions
    │   └── india.ts              # PAN / Aadhaar / IFSC / PIN / mobile … validators and formatters
    ├── data/                     # reference data used by the app and the generator
    │   ├── india-data.ts         #   36 states & UTs, 162 cities with PINs, names by region, jobs, destinations, banks
    │   ├── occupations.ts        #   60 occupations in 14 groups, with city hubs and CTC ranges
    │   └── settings.ts           #   default company profile + document checklists per mode
    ├── mock/                     # the local database (stand-in for a real backend)
    │   ├── store.ts              #   IndexedDB persistence, cache, write queue, cross-tab sync
    │   ├── crypto.ts             #   PBKDF2 password hashing (Web Crypto)
    │   ├── images.ts             #   SVG signatures & document placeholders
    │   ├── sampleDocs.ts         #   sample document previews drawn on demand
    │   └── seed/
    │       ├── index.ts          #   generates the full sample database (overseas + staff accounts)
    │       └── domestic.ts       #   India-hiring employees and appointment terms
    ├── styles/
    │   └── index.css             # Tailwind + "Ledger" theme tokens
    └── types/
        └── index.ts              # shared TypeScript types
```

</details>

**Where to put new code**

| You are adding… | Put it in |
|---|---|
| A new screen | `src/pages/<area>/` and register it in `src/app/routes/lazyPages.ts` + `src/app/App.tsx` |
| A reusable visual element | `src/components/ui/` |
| A console-only widget | `src/components/console/` |
| Reading or changing data | a function in `src/services/db.ts` (with a permission check) |
| A new role or permission | `src/lib/access.ts` |
| Static lists (cities, jobs, …) | `src/data/` |
| Sample data | `src/mock/seed/` (bump `SCHEMA_VERSION` in `src/mock/store.ts`) |

---

## 🏗 Architecture

```text
 Pages & components ──▶ services/db.ts ──▶ mock/store.ts ──▶ IndexedDB (browser)
   (React, routes)       • data API          • cache + write queue
                         • permissions       • cross-tab updates
                         • business rules    • seeds on first visit
```

### Data layer — `src/services/db.ts`

Every page talks to the data only through `services/db.ts`. It:

- **checks permissions** for every action (`assertCan(actor, 'applications.decide')` …) using `lib/access.ts`;
- applies the **business rules**: published agreements are immutable (only archived), submission snapshots are never modified, approval history and audit logs are append-only, sign-in must use the right portal and position;
- follows the **business mode**: lists, agreements and requests show only the current mode;
- writes an **audit-log entry** for every change.

To connect a real backend later, replace the bodies of these functions with API calls — the pages do not need to change.

### Local database — `src/mock/store.ts`

- One JSON-shaped object in **IndexedDB** (falls back to memory if storage is blocked).
- Reads come from an in-memory cache; writes are **queued** so two quick actions never overwrite each other.
- Other open tabs are told to refresh via `BroadcastChannel`.
- `SCHEMA_VERSION` triggers a fresh seed when the data shape changes.

### Authentication — `src/context/AuthContext.tsx`

- Passwords are hashed with **PBKDF2-SHA256 (120,000 iterations, random salt)** using the Web Crypto API and compared in constant time.
- The session stores only the account id; the profile is re-read on load, so suspended or deleted accounts are signed out.
- `ConsoleLayout` guards routes: signed-out visitors go to the portal's login; people in the wrong portal are sent to their own.

### Routing & speed — `src/app/`

- Every page is a separate chunk loaded on demand (`lazyPages.ts`), pre-fetched on link hover/focus and when the browser is idle.
- `<Suspense>` wraps only the content area, so the navbar, sidebar and top bar never disappear.
- `ScrollManager` sends new pages to the top and restores the exact position on Back / Forward (window and console content).
- Lists keep filters, search, sort and page in the URL.

---

## 🧮 Data model & sample data

### Collections

| Collection | What it holds |
|---|---|
| `settings` | Company profile, business mode, document checklist |
| `admins` | Staff & admin accounts (role, status, password hash) |
| `compliance` | Agreement versions per mode (draft / published / archived) |
| `employees` | Candidates and new joiners, incl. `india` profile (ID, address, statutory, overseas or joining details) |
| `submissions` | Immutable snapshots of each submission with signature and accepted agreement version |
| `approvalHistory` | Submitted / approved / rejected / correction / edited / resubmitted events |
| `auditLogs` | Every action by every person |
| `consents` | DPDP consent records (purposes, language, time) |
| `dataRequests` | Access / correction / erasure / nomination requests, with due dates and assignee |
| `grievances` | Complaints by category and channel, with assignee and resolution |

Types are in [`src/types/index.ts`](src/types/index.ts).

### Sample data (generated, identical on every reset)

| | |
|---|---|
| People | **2,000** — 1,100 overseas candidates + 900 India-hiring employees |
| Geography | **All 36 states & UTs**, 162 cities with real PIN codes and districts |
| Occupations | **60 in 14 groups** — Technology, Engineering, Healthcare, Education, Finance & Banking, Business & Management, Sales & Marketing, Creative & Media, Legal & Compliance, Hospitality & Retail, Skilled Trades & Construction, Logistics & Transport, Agriculture, Students & Trainees |
| Background | Student, Fresher, Employed, Self-employed, Between jobs |
| Realism | Tech jobs cluster in Bengaluru / Hyderabad / Pune; agronomists in Punjab & Haryana; tourism roles in Goa, Rajasthan, Ladakh; teachers & nurses near home; names match the region |
| Workflow | Every status, correction → resubmission loops, edits with field-level diffs, ~4,000 history events, ~8,000 audit entries |
| Size | ~19 MB in IndexedDB (sample document images are drawn on demand, not stored) |

All people, numbers, employers and documents are **fictitious**. Formats are valid Indian formats so the validators can be demonstrated.

**Reset:** Admin Console → Company Settings → *Reset to sample data* (Super Admin). **Export:** *Download as JSON* (password hashes are excluded).

---

## 🇮🇳 Indian formats & compliance coverage

| Area | What the app does |
|---|---|
| Emigration Act, 1983 & Rules | Recruiting Agent licence shown; ECR/ECNR; emigration clearance; PBBY insurance; service charge capped and receipted with GST |
| DPDP Act, 2023 | Purpose-specific consent with notice language; data-rights requests with due dates; grievance handling; retention date; masked Aadhaar & bank numbers |
| Aadhaar Act & UIDAI norms | Aadhaar optional; only last 4 digits stored |
| IT Act, 2000 (s. 10A) | Electronic acceptance + handwritten signature recorded as an electronic record (agreement text does not over-claim a statutory e-signature) |
| Labour Codes (2025) | India-hiring terms cover appointment letter, wages, PF / ESI / gratuity, notice and full-and-final timelines |
| POSH Act, 2013 | Appointment terms include POSH policy acknowledgement |
| Transgender Persons Act, 2019 | "Transgender" gender option |
| Income-tax | PAN validation; tax-regime choice for TDS |

> ⚠️ This is a **software prototype, not legal advice**. Laws and rules change; have your legal / compliance advisers review the agreement texts and processes before real use.

---

## 🎨 Design system, navigation & shortcuts

The full rules are in **[docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md)**. In short:

- **One header layout** for every page; titles match the menu.
- **One Back per screen** — console top bar (or mobile header), or top-left on public pages. Back restores filters, page and scroll; opened directly, it goes to the parent page.
- **lucide-react icons only**, consistent sizes, every icon-only button has a label and tooltip.

| Shortcut | Action |
|---|---|
| **Ctrl + K** / **⌘ K** or **/** | Quick search: pages, actions and people |
| **G** then **D / C / A / R / S / L / T / P** | Dashboard · Candidates · Agreements · Requests · Staff · Logs · Settings · Profile |
| **?** | All shortcuts |
| **Esc** | Close a dialog |
| **Alt + ←** | Back |

---

## 📜 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server on http://localhost:3000 (also reachable on your network) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build on http://localhost:4173 |
| `npm run typecheck` | TypeScript check of the whole project (`lint` is an alias) |
| `npm run clean` | Delete `dist/` |

With Bun, replace `npm run` with `bun run`.

---

## 📦 Building & deploying

```bash
npm run build      # outputs static files to dist/
npm run preview    # check the build locally
```

`dist/` is a static single-page app — no server, database or environment variables are needed.

### Deploy to Vercel (recommended)

The repo includes a [`vercel.json`](vercel.json) that sets the Vite build, the SPA fallback (so `/admin/employees` works on refresh) and long-term caching for hashed assets.

**From the dashboard**

1. Push this repository to GitHub (see below).
2. On [vercel.com/new](https://vercel.com/new), import the repository.
3. Keep the detected settings (Framework: **Vite**, Build: `npm run build`, Output: `dist`) and click **Deploy**.

Every push to `main` then deploys to production, and every pull request gets its own preview URL.

**From the command line**

```bash
npm i -g vercel
vercel          # first run links the project and creates a preview deployment
vercel --prod   # deploy to production
```

### Push to GitHub

```bash
git add -A
git commit -m "Initial commit"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

The `credentials/` folder, `.env` files, `dist/` and `node_modules/` are git-ignored and will not be uploaded.

### Other static hosts

Netlify, Cloudflare Pages, GitHub Pages, S3 + CloudFront or Nginx also work: serve `dist/` and send unknown paths to `index.html` (e.g. Netlify `_redirects`: `/* /index.html 200`).

> **Note:** each visitor's browser holds its **own** copy of the mock database, so data entered on the live site is not shared between people or devices (see below).

---

## 🛡 Security notes & limitations

This is a prototype designed to demonstrate the workflow end to end. Before real use:

| Limitation | What to do for production |
|---|---|
| Data is stored **in each browser** (IndexedDB); different browsers and devices do not share data | Replace `services/db.ts` with calls to a real backend + database |
| Permissions are enforced in client code | Enforce the same rules on the server; never trust the client |
| Password hashing and sessions run in the browser | Use a proper identity service (with 2FA), server sessions, HTTPS only |
| Demo accounts and passwords are in the seed file | Remove them; create real accounts; rotate credentials |
| Uploaded files are stored as data URLs inside the database | Store files in object storage with virus scanning and access control |
| No automated tests yet | Add unit and end-to-end tests (see roadmap) |
| Agreement texts are samples | Have them reviewed by legal counsel |

---

## 🗺 Roadmap

100 features are tracked in **[docs/FEATURE-ROADMAP.md](docs/FEATURE-ROADMAP.md)** — **32 done**, the rest grouped into batches:

1. **Reviewer tools** — assign applications, bulk actions, per-document checklist, internal notes, duplicate detection
2. **Letters & forms** — offer & appointment letters, EPF Form 11 / Form 2, Form 12BB, candidate PDF receipt
3. **Security hardening** — 2FA, auto sign-out, lockout after failed attempts, session list
4. **Reports** — monthly trends, funnel, destination / location reports, time-to-decision
5. **Overseas pipeline** — demand letters, interviews, medicals, visa & tickets, minimum referral wage checks
6. **DPDP self-service** — download my data, automatic erasure, consent withdrawal, data-sharing log

---

## 🤝 Contributing

1. Create a branch: `git checkout -b feature/short-name`
2. Follow the folder guide above and the rules in `docs/DESIGN-SYSTEM.md`
3. Keep all data access in `src/services/db.ts`, with a permission check for anything that changes data
4. Run `npm run typecheck` and `npm run build` before opening a pull request
5. If you change the sample data shape, bump `SCHEMA_VERSION` in `src/mock/store.ts`
6. **Never commit credentials** — the `credentials/` folder is git-ignored for this reason

---

## 🙏 Credits & licence

**Designed & developed by Dreamers and Achievers.** © 2026 All rights reserved.

### Contributors

- [@mondalbikram132005-code](https://github.com/mondalbikram132005-code)

Built with [React](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [React Router](https://reactrouter.com), [lucide-react](https://lucide.dev), [signature_pad](https://github.com/szimek/signature_pad) and the [IBM Plex](https://www.ibm.com/plex/) typefaces.

No open-source licence has been chosen yet, so all rights are reserved by default. If you intend others to use or contribute to this code, add a `LICENSE` file (for example MIT or Apache-2.0) before publishing.

<div align="center">

<sub><a href="#apex-onboarding--compliance-portal">↑ Back to top</a></sub>

</div>
