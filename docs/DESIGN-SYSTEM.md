# Design System — Navigation, Icons & Speed

The rules every page follows, so the site stays consistent and fast as features are added.
Theme: **Ledger** (warm paper, ink, pine green, brass) — tokens live in `src/styles/index.css`.

---

## 1. Principles

1. **One way to do each thing.** One Back control per screen, one header layout, one search.
2. **Never lose the person's place.** Back returns to the exact view: filters, search, page and scroll position.
3. **The frame never moves.** Navbar, sidebar, top bar and footer stay put; only the content area changes.
4. **Every icon has words.** Icon-only buttons always have an accessible name and a tooltip.
5. **Fast by default.** Pages load on demand and are pre-fetched before they are clicked.

---

## 2. Layout shells

| Shell | Used for | Structure |
|---|---|---|
| **Public** | Home, Register, Status, Compliance, Confirmation, Sign-in chooser | Navbar · content · footer. The window scrolls. |
| **Console** | Admin Console (`/admin`), Staff Workspace (`/staff`) | Fixed sidebar · pinned top bar · scrolling content (`<main data-scroll-root>`). |
| **Bare** | Administrator Login, Staff Login | Full-screen, no navigation. |

Admin Console uses a dark ink sidebar; Staff Workspace a light paper sidebar, so people always know which portal they are in.

---

## 3. Page header

Every page uses the same order (component: `components/ui/PageHeader.tsx`):

```
[← Back to …]                 ← public pages only (console: Back is in the top bar)
EYEBROW                       ← optional context, brass, uppercase
Title                         [secondary action] [primary action]
Description (one sentence)
```

- Title: serif, `text-[1.75rem] sm:text-3xl`. Use the **same words as the menu item** ("Candidates", not "Employee Applications Management").
- Description: `text-sm text-slate-600`, one sentence, says what the page is for.
- Actions: right-aligned, bottom-aligned with the title; primary action last.

---

## 4. Back navigation

Component: `components/ui/BackButton.tsx`.

| Situation | What Back does |
|---|---|
| Came from another page of the site | Goes back in history → filters, page number and scroll are restored |
| Opened the page directly (new tab, bookmark, shared link) | Goes to the logical parent (`fallback`) |

**Where it is placed**

| Area | Placement | Fallback |
|---|---|---|
| Console (desktop) | Top bar, left of the breadcrumb, on every page except the workspace home | Detail pages → their list; other pages → workspace home |
| Console (mobile) | Header, left | Same |
| Public pages | Top-left, above the title, labelled "Home" / "Website" | `/` |
| Registration steps | The form's own "Back: <step>" button (moves between steps, not pages) | — |

Rules: never add a second Back on the same screen; never use a plain link to the list as "back" (it would drop the filters). The browser's own Back and **Alt + ←** work everywhere.

**Breadcrumb (console top bar):** `Portal / Section / Item` — every part except the last is a link.

---

## 5. Keeping the view

- Lists keep their state **in the address**: `/admin/employees?state=Kerala&group=Healthcare&page=3`. Back, reload and shared links show the same view.
- Scroll (`src/app/ScrollManager.tsx`): new page → top; Back/Forward → previous position (window and console content); `#anchor` → that section.
- Dashboard bars link to the list with the filter already in the address.

---

## 6. Shortcuts

Console only; ignored while typing in a field.

| Keys | Action |
|---|---|
| **Ctrl + K** (⌘ K on Mac) or **/** | Quick search: pages, actions and people (name, reference, PAN, passport, mobile, email, city) |
| **G** then **D** | Dashboard / My Work |
| **G** then **C** | Candidates |
| **G** then **A** | Agreements |
| **G** then **R** | Requests & Grievances |
| **G** then **S** | Staff & Roles (admins) |
| **G** then **L** | Audit / Activity Log |
| **G** then **T** | Company Settings (Super Admin) |
| **G** then **P** | My Profile |
| **?** | Show all shortcuts |
| **Esc** | Close a dialog |
| **Alt + ←** | Back (browser) |

Shortcut hints appear in tooltips, on menu items on hover (`G C`), in the quick-search list and in the **?** dialog. Only pages the person's role can open are offered.

---

## 7. Icons

- Library: **lucide-react** only. No emoji, no mixed icon sets.
- Sizes: **16 px** (`w-4 h-4`) in buttons, menus and inputs · **14 px** inside small text · **20 px** in mobile headers · **24–28 px** only for page-level illustrations.
- Icon-only buttons use `components/ui/IconButton.tsx`: 32 px hit area, `aria-label`, tooltip with shortcut, visible focus ring.
- Decorative icons next to text get `aria-hidden`.
- Same meaning → same icon everywhere:

| Meaning | Icon |
|---|---|
| Back | `ArrowLeft` |
| Search | `Search` |
| Keyboard shortcuts | `Keyboard` |
| Candidates | `Users` |
| Agreements | `FileCheck2` |
| Requests | `Inbox` |
| Audit / activity | `ScrollText` |
| Settings | `Settings` |
| Profile | `UserRound` |
| Staff & roles | `UserCog` |
| Sign out | `LogOut` |
| Open outside | `ExternalLink` |

---

## 8. Speed rules

| Rule | How |
|---|---|
| Load pages on demand | `app/routes/lazyPages.ts` — each page is its own file (`page(key, exportName)`) |
| Pre-fetch before the click | Menu links pre-fetch on hover/focus; quick-search rows on hover; all of a person's console pages when the browser is idle; public next steps (Register, Status, Login) on idle |
| Don't blank the screen | `<Suspense>` wraps only the content area; fallback is `PageSkeleton` |
| Small data | Sample document previews are drawn on demand (`mock/sampleDocs.ts`), not stored |
| Fast lists | Filtering and sorting happen in memory with `useMemo`; 10 rows per page |

---

## 9. Accessibility checklist (every new page)

- One `h1` per page; headings in order.
- Every control reachable by keyboard; visible focus ring.
- Icon-only controls have a name; dialogs have `role="dialog"`, `aria-modal`, close on **Esc**, and return focus when closed.
- Current menu item and breadcrumb use `aria-current="page"`.
- Result counts that change use `aria-live="polite"`.
- Text contrast meets WCAG AA on paper and ink backgrounds.

---

## 10. Building blocks

| Component | File |
|---|---|
| `PageHeader` | `src/components/ui/PageHeader.tsx` |
| `BackButton`, `canGoBackInApp()` | `src/components/ui/BackButton.tsx` |
| `IconButton`, `Kbd`, `MOD_KEY` | `src/components/ui/IconButton.tsx` |
| `PageSkeleton` | `src/components/ui/PageSkeleton.tsx` |
| `CommandPalette` (quick search) | `src/components/console/CommandPalette.tsx` |
| `useConsoleShortcuts`, `ShortcutsDialog` | `src/components/console/shortcuts.tsx` |
| Page loading & pre-fetch | `src/app/routes/lazyPages.ts` |
| Console shell & menu (`NAV`) | `src/layouts/ConsoleLayout.tsx` |
