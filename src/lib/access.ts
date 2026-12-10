/**
 * Who can do what.
 *
 * Two sign-in portals:
 *   • Administrator Login → Admin Console   (/admin)
 *   • Staff Login         → Staff Workspace (/staff)
 *
 * Each role belongs to exactly one portal. Permissions are checked in the
 * data layer (services/db.ts) as well as in the UI, so hiding a button is
 * never the only protection.
 */
import type { AdminRole, AdminUser } from '../types';

export type Portal = 'admin' | 'staff';

export type Permission =
  | 'candidates.view'
  | 'candidates.export'
  | 'applications.decide' // approve / reject
  | 'applications.correct' // request corrections
  | 'applications.edit' // edit candidate details
  | 'agreements.draft'
  | 'agreements.publish'
  | 'requests.handle' // data-rights requests & grievances
  | 'requests.viewAll'
  | 'audit.viewAll'
  | 'staff.manage'
  | 'settings.manage'
  | 'database.manage';

export const ROLE_INFO: Record<AdminRole, { label: string; portal: Portal; summary: string }> = {
  super_admin: {
    label: 'Super Admin',
    portal: 'admin',
    summary: 'Owner or director. Full control, including company settings and the database.',
  },
  operations_admin: {
    label: 'Operations Admin',
    portal: 'admin',
    summary: 'Branch or operations head. Everything except company settings and the database.',
  },
  compliance_officer: {
    label: 'Compliance Officer',
    portal: 'staff',
    summary: 'Approves or rejects applications, requests corrections, drafts agreements.',
  },
  recruitment_executive: {
    label: 'Recruitment Executive',
    portal: 'staff',
    summary: 'Edits candidate details, verifies documents, requests corrections. Cannot approve or reject.',
  },
  auditor: {
    label: 'Auditor (view only)',
    portal: 'staff',
    summary: 'Read-only access to applications and the audit log, for inspections.',
  },
};

const ALL: Permission[] = [
  'candidates.view', 'candidates.export', 'applications.decide', 'applications.correct', 'applications.edit',
  'agreements.draft', 'agreements.publish', 'requests.handle', 'requests.viewAll', 'audit.viewAll',
  'staff.manage', 'settings.manage', 'database.manage',
];

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: ALL,
  operations_admin: ALL.filter((p) => p !== 'settings.manage' && p !== 'database.manage'),
  compliance_officer: ['candidates.view', 'applications.decide', 'applications.correct', 'agreements.draft', 'requests.handle'],
  recruitment_executive: ['candidates.view', 'applications.correct', 'applications.edit', 'requests.handle'],
  auditor: ['candidates.view', 'audit.viewAll', 'requests.viewAll'],
};

export const portalOf = (role: AdminRole): Portal => ROLE_INFO[role].portal;
export const portalBase = (portal: Portal) => (portal === 'admin' ? '/admin' : '/staff');
export const portalName = (portal: Portal) => (portal === 'admin' ? 'Admin Console' : 'Staff Workspace');

export function can(user: Pick<AdminUser, 'role'> | null | undefined, permission: Permission): boolean {
  return !!user && ROLE_PERMISSIONS[user.role]?.includes(permission);
}

/** Roles an actor may assign when creating or editing accounts */
export function assignableRoles(actorRole: AdminRole): AdminRole[] {
  if (actorRole === 'super_admin') return Object.keys(ROLE_INFO) as AdminRole[];
  if (actorRole === 'operations_admin') return ['compliance_officer', 'recruitment_executive', 'auditor'];
  return [];
}
