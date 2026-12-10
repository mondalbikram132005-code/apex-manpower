/**
 * Data service — backed by the local mock database (src/mock/store.ts).
 *
 * No Firebase, no network calls. Function names and signatures are the
 * same as before, so pages and components did not need to change.
 *
 * Rules enforced here (not just in the UI):
 *   • every staff/admin action checks the actor's role permissions (lib/access.ts)
 *   • people can only sign in through the portal their role belongs to
 *   • published agreements cannot be edited (only archived)
 *   • submission snapshots are never modified after they are written
 *   • approval history and audit logs are append-only
 *   • lists and agreements follow the current business mode (overseas / India hiring)
 */
import type {
  EmployeeApplication,
  ComplianceAgreement,
  SubmissionSnapshot,
  ApprovalHistoryItem,
  AuditLogItem,
  CompanySettings,
  AdminUser,
  UploadedDocument,
  ConsentRecord,
  DataRequest,
  Grievance,
  AdminRole,
  BusinessMode,
} from '../types';
import { hashPassword, verifyPassword } from '../mock/crypto';
import { DOC_REQUIREMENTS_BY_MODE } from '../data/settings';
import { assignableRoles, can, portalOf, ROLE_INFO, type Permission, type Portal } from '../lib/access';
import {
  readDb,
  writeDb,
  ensureDatabase,
  resetDatabase,
  exportDatabase,
  nowIso,
  makeId,
  type MockDatabase,
  type StoredAdmin,
} from '../mock/store';

type ActingAdmin = { uid?: string; email: string; name?: string };

// ----------------- INTERNAL HELPERS -----------------

function pushAudit(
  db: MockDatabase,
  eventType: AuditLogItem['eventType'],
  affectedRecord: string,
  summary: string,
  actor: string,
  metadata: Record<string, any> = {}
) {
  db.auditLogs.unshift({
    logId: makeId('LOG'),
    actor,
    eventType,
    affectedRecord,
    timestamp: nowIso(),
    summary,
    metadata,
  });
}

function pushHistory(db: MockDatabase, item: Omit<ApprovalHistoryItem, 'historyId'>) {
  db.approvalHistory.unshift({ historyId: makeId('HIST'), ...item });
}

function findEmployee(db: MockDatabase, applicationId: string): EmployeeApplication {
  const emp = db.employees.find((e) => e.applicationId === applicationId);
  if (!emp) throw new Error(`Application ${applicationId} was not found.`);
  return emp;
}

/** Admin-only operations: the acting admin must exist and be active. */
function assertAdmin(db: MockDatabase, admin: { uid?: string; email?: string }): StoredAdmin {
  const found = db.admins.find(
    (a) => a.uid === admin.uid || (admin.email && a.email.toLowerCase() === admin.email.toLowerCase())
  );
  if (!found || found.status !== 'active') {
    throw new Error('This action requires an active administrator account.');
  }
  return found;
}

/** The acting account must exist, be active, and hold the permission. */
function assertCan(db: MockDatabase, actor: { uid?: string; email?: string }, permission: Permission): StoredAdmin {
  const found = assertAdmin(db, actor);
  if (!can(found, permission)) {
    throw new Error(`Your role (${ROLE_INFO[found.role].label}) is not allowed to do this.`);
  }
  return found;
}

const modeOf = (db: MockDatabase): BusinessMode => db.settings.businessMode ?? 'overseas';
const trackOf = (e: EmployeeApplication): BusinessMode => e.track ?? 'overseas';
const agreementModeOf = (a: ComplianceAgreement): BusinessMode => a.mode ?? 'overseas';
/** Application IDs that belong to the current business mode */
const idsInMode = (db: MockDatabase) =>
  new Set(db.employees.filter((e) => trackOf(e) === modeOf(db)).map((e) => e.applicationId));

function stripPassword({ passwordHash: _p, ...admin }: StoredAdmin): AdminUser {
  return admin;
}

/** Kept for compatibility with callers; the mock store accepts undefined fields. */
export function removeUndefinedFields<T>(obj: T): T {
  if (obj === null || obj === undefined) return null as any;
  if (Array.isArray(obj)) return obj.map((item) => removeUndefinedFields(item)) as any;
  if (typeof obj === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) cleaned[key] = removeUndefinedFields(value);
    }
    return cleaned as T;
  }
  return obj;
}

// ----------------- BOOTSTRAP -----------------

/** Creates the local database with sample data on first visit. */
export async function seedInitialDataIfEmpty(): Promise<void> {
  await ensureDatabase();
}

// ----------------- AUDIT LOGS -----------------

export async function logAuditEvent(
  eventType: AuditLogItem['eventType'],
  affectedRecord: string,
  summary: string,
  actor: string = 'System',
  metadata?: Record<string, any>
): Promise<void> {
  try {
    await writeDb((db) => pushAudit(db, eventType, affectedRecord, summary, actor, metadata));
  } catch (error) {
    console.error('Failed to log audit event:', error);
  }
}

/**
 * Audit log. People without "audit.viewAll" (most staff) only get their own entries.
 */
export async function fetchAuditLogs(limitCount = 100, viewer?: Pick<AdminUser, 'email' | 'role'>): Promise<AuditLogItem[]> {
  return readDb((db) =>
    db.auditLogs
      .filter((l) => !viewer || can(viewer, 'audit.viewAll') || l.actor.toLowerCase() === viewer.email.toLowerCase())
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, limitCount)
  );
}

// ----------------- COMPLIANCE AGREEMENTS -----------------

export async function getActiveComplianceAgreement(): Promise<ComplianceAgreement> {
  return readDb((db) => {
    const mine = db.compliance.filter((a) => agreementModeOf(a) === modeOf(db));
    const published = mine
      .filter((a) => a.status === 'published')
      .sort((a, b) => (b.effectiveDate || b.createdAt).localeCompare(a.effectiveDate || a.createdAt));
    if (published[0]) return published[0];
    // Nothing published: fall back to the most recent archived version
    const archived = mine
      .filter((a) => a.status === 'archived')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (archived[0]) return archived[0];
    throw new Error('No compliance agreement has been published yet.');
  });
}

export async function getAllComplianceAgreements(): Promise<ComplianceAgreement[]> {
  return readDb((db) =>
    db.compliance.filter((a) => agreementModeOf(a) === modeOf(db)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  );
}

export async function createDraftAgreement(
  data: Omit<ComplianceAgreement, 'agreementId' | 'createdAt' | 'status'>,
  actorEmail: string
): Promise<ComplianceAgreement> {
  return writeDb((db) => {
    assertCan(db, { email: actorEmail }, 'agreements.draft');
    const mode = modeOf(db);
    if (db.compliance.some((a) => agreementModeOf(a) === mode && a.version.trim() === data.version.trim())) {
      throw new Error(`Version ${data.version} already exists. Please use a new version number.`);
    }
    const newAgreement: ComplianceAgreement = {
      ...data,
      agreementId: `AGR-${mode === 'domestic' ? 'IN-' : ''}${new Date().getFullYear()}-V${data.version.replace(/[^0-9A-Za-z]+/g, '-')}`,
      status: 'draft',
      mode,
      createdAt: nowIso(),
    };
    db.compliance.push(newAgreement);
    pushAudit(
      db,
      'COMPLIANCE_DRAFT_CREATED',
      newAgreement.agreementId,
      `Created draft agreement version ${data.version}: "${data.title}"`,
      actorEmail
    );
    return newAgreement;
  });
}

export async function updateDraftAgreement(
  agreementId: string,
  data: Partial<ComplianceAgreement>,
  actorEmail: string
): Promise<void> {
  await writeDb((db) => {
    assertCan(db, { email: actorEmail }, 'agreements.draft');
    const agreement = db.compliance.find((a) => a.agreementId === agreementId);
    if (!agreement) throw new Error(`Agreement ${agreementId} was not found.`);
    if (agreement.status !== 'draft') {
      throw new Error('Published compliance agreements are strictly immutable. Please create a new version.');
    }
    const { agreementId: _id, status: _s, createdAt: _c, ...editable } = data;
    Object.assign(agreement, editable);
    pushAudit(db, 'COMPLIANCE_DRAFT_CREATED', agreementId, `Updated draft agreement "${agreement.title}"`, actorEmail);
  });
}

export async function publishAgreementVersion(agreementId: string, actorEmail: string): Promise<void> {
  await writeDb((db) => {
    assertCan(db, { email: actorEmail }, 'agreements.publish');
    const target = db.compliance.find((a) => a.agreementId === agreementId);
    if (!target) throw new Error(`Agreement ${agreementId} was not found.`);
    if (target.status === 'archived') throw new Error('Archived agreements cannot be published again.');

    const archived: string[] = [];
    for (const a of db.compliance) {
      // Only the agreement for the same business mode is replaced
      if (a.status === 'published' && a.agreementId !== agreementId && agreementModeOf(a) === agreementModeOf(target)) {
        a.status = 'archived';
        archived.push(a.version);
      }
    }
    target.status = 'published';
    target.publishedAt = nowIso();
    target.publishedBy = actorEmail;

    pushAudit(
      db,
      'COMPLIANCE_VERSION_PUBLISHED',
      agreementId,
      `Published compliance agreement version ${target.version}` +
        (archived.length ? `; version ${archived.join(', ')} archived` : ''),
      actorEmail
    );
  });
}

// ----------------- EMPLOYEE SUBMISSION WORKFLOW -----------------

export async function submitNewEmployeeApplication(
  formData: Omit<EmployeeApplication, 'applicationId' | 'status' | 'submittedAt'>,
  agreement: ComplianceAgreement,
  signatureDataUrl: string,
  /** DPDP Act consent given on the form; stored as its own record */
  consent?: { noticeLanguage: string; purposes: string[] }
): Promise<{ applicationId: string; submissionId: string }> {
  return writeDb((db) => {
    // Unique reference: APP-YYYY-NNNNN (overseas) or EMP-YYYY-NNNNN (India hiring)
    const year = new Date().getFullYear();
    const mode = modeOf(db);
    const prefix = mode === 'domestic' ? 'EMP' : 'APP';
    let applicationId: string;
    do {
      applicationId = `${prefix}-${year}-${Math.floor(10000 + Math.random() * 90000)}`;
    } while (db.employees.some((e) => e.applicationId === applicationId));

    const submissionId = makeId('SUB');
    const timestamp = nowIso();

    const documents: UploadedDocument[] = (formData.documents || []).map((d) => ({
      ...d,
      fileSize: d.fileSize || 0,
      uploadedAt: d.uploadedAt || timestamp,
      storagePath: d.storagePath || `local/${applicationId}/${d.name}`,
    }));

    const consentId = consent ? `CNS-${applicationId.slice(-5)}` : undefined;
    const retainUntil = new Date(Date.now() + 7 * 365.25 * 86_400_000).toISOString().slice(0, 10);

    const fields = removeUndefinedFields({
      ...formData,
      track: mode,
      employeeId: formData.employeeId || '',
      recruitmentReference: formData.recruitmentReference || '',
      documents,
      india: formData.india ? { ...formData.india, consentId, retainUntil } : undefined,
    });

    if (consent && consentId) {
      db.consents.push({
        consentId,
        applicationId,
        noticeVersion: 'DPDP-NOTICE-1.0',
        noticeLanguage: consent.noticeLanguage,
        purposes: consent.purposes,
        givenAt: timestamp,
        channel: 'Web portal',
      });
    }

    db.submissions.push({
      submissionId,
      applicationId,
      fieldSnapshot: fields,
      acceptedAgreementId: agreement.agreementId,
      acceptedAgreementVersion: agreement.version,
      acceptedAgreementTitle: agreement.title,
      agreementTermsChecked: true,
      acceptanceTimestamp: timestamp,
      signatureDataUrl,
      signatureStoragePath: `local/${applicationId}/${submissionId}/signature.png`,
      submissionTimestamp: timestamp,
    });

    db.employees.unshift({
      ...fields,
      applicationId,
      status: 'Pending Review',
      latestSubmissionId: submissionId,
      acceptedAgreementVersion: agreement.version,
      submittedAt: timestamp,
      updatedAt: timestamp,
    });

    pushHistory(db, {
      applicationId,
      actionType: 'submitted',
      timestamp,
      reason: 'Initial employee registration and digital signature submitted.',
    });
    const actor = formData.email || 'Candidate Portal';
    pushAudit(db, 'EMPLOYEE_SUBMITTED', applicationId, `New application submitted by ${formData.fullName} for position ${formData.jobTitle}`, actor);
    pushAudit(db, 'COMPLIANCE_ACCEPTED', agreement.agreementId, `Agreement v${agreement.version} accepted for application ${applicationId}`, actor);
    pushAudit(db, 'SIGNATURE_SUBMITTED', submissionId, `Digital handwritten signature captured for application ${applicationId} (Agreement v${agreement.version})`, actor);

    return { applicationId, submissionId };
  });
}

/** Resubmit after a correction request. Creates a new immutable snapshot. */
export async function resubmitCorrectedApplication(
  applicationId: string,
  updatedFields: Partial<EmployeeApplication>,
  agreement: ComplianceAgreement,
  signatureDataUrl?: string
): Promise<string> {
  return writeDb((db) => {
    const current = findEmployee(db, applicationId);
    if (current.status !== 'Correction Requested') {
      throw new Error('This application is not awaiting a correction.');
    }
    const submissionId = makeId('SUB');
    const timestamp = nowIso();

    // No new signature drawn: carry over the signature from the previous submission
    const previous = db.submissions.find((s) => s.submissionId === current.latestSubmissionId);
    const signature = signatureDataUrl || previous?.signatureDataUrl || '';

    // Candidates may not change identity, status or review fields through a resubmission
    const {
      applicationId: _a, status: _s, submittedAt: _t, approvedAt: _ap, approvedBy: _ab,
      reviewedAt: _ra, reviewedBy: _rb, idOrPassportNumber: _id, latestSubmissionId: _l,
      ...allowed
    } = updatedFields;

    Object.assign(current, removeUndefinedFields(allowed), {
      status: 'Pending Review',
      latestSubmissionId: submissionId,
      acceptedAgreementVersion: agreement.version,
      updatedAt: timestamp,
    });

    db.submissions.push({
      submissionId,
      applicationId,
      fieldSnapshot: structuredClone(current),
      acceptedAgreementId: agreement.agreementId,
      acceptedAgreementVersion: agreement.version,
      acceptedAgreementTitle: agreement.title,
      agreementTermsChecked: true,
      acceptanceTimestamp: timestamp,
      signatureDataUrl: signature,
      signatureStoragePath: `local/${applicationId}/${submissionId}/signature.png`,
      submissionTimestamp: timestamp,
    });

    pushHistory(db, {
      applicationId,
      actionType: 'resubmitted',
      timestamp,
      reason: 'Candidate submitted corrected fields and renewed compliance verification.',
    });
    pushAudit(db, 'EMPLOYEE_SUBMITTED', applicationId, 'Corrected application resubmitted by candidate', current.email);
    if (signatureDataUrl) {
      pushAudit(db, 'SIGNATURE_SUBMITTED', submissionId, `New signature captured for resubmission of ${applicationId}`, current.email);
    }
    return submissionId;
  });
}

// ----------------- EMPLOYEE QUERIES & DETAILS -----------------

export async function getEmployeeByApplicationId(applicationId: string): Promise<EmployeeApplication | null> {
  const id = applicationId.trim().toUpperCase();
  return readDb((db) => db.employees.find((e) => e.applicationId === id) ?? null);
}

/** Candidate self-service lookup: reference ID + passport/ID number or email. */
export async function verifyEmployeeLookup(
  applicationId: string,
  idOrPassport: string
): Promise<EmployeeApplication | null> {
  const id = applicationId.trim().toUpperCase();
  const proof = idOrPassport.trim().toLowerCase();
  if (!id || !proof) return null;
  return readDb((db) => {
    const emp = db.employees.find((e) => e.applicationId === id);
    if (!emp) return null;
    const matches =
      emp.idOrPassportNumber.trim().toLowerCase() === proof || emp.email.trim().toLowerCase() === proof;
    return matches ? emp : null;
  });
}

export async function fetchAllEmployees(): Promise<EmployeeApplication[]> {
  return readDb((db) =>
    db.employees.filter((e) => trackOf(e) === modeOf(db)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  );
}

export async function fetchSubmissionDetails(submissionId: string): Promise<SubmissionSnapshot | null> {
  return readDb((db) => db.submissions.find((s) => s.submissionId === submissionId) ?? null);
}

export async function fetchApplicationHistory(applicationId: string): Promise<ApprovalHistoryItem[]> {
  return readDb((db) =>
    db.approvalHistory
      .filter((h) => h.applicationId === applicationId)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  );
}

// ----------------- ADMIN APPROVAL ACTIONS -----------------

export async function approveEmployeeApplication(applicationId: string, adminUser: ActingAdmin): Promise<void> {
  await writeDb((db) => {
    const admin = assertCan(db, adminUser, 'applications.decide');
    const emp = findEmployee(db, applicationId);
    const timestamp = nowIso();
    Object.assign(emp, {
      status: 'Approved',
      approvedAt: timestamp,
      approvedBy: admin.email,
      reviewedAt: timestamp,
      reviewedBy: admin.uid,
      updatedAt: timestamp,
    });
    pushHistory(db, {
      applicationId,
      actionType: 'approved',
      adminUid: admin.uid,
      adminEmail: admin.email,
      timestamp,
      reason: 'Application verified and approved for international deployment.',
    });
    pushAudit(db, 'APPLICATION_APPROVED', applicationId, `Application approved by ${admin.email}`, admin.email);
  });
}

export async function rejectEmployeeApplication(
  applicationId: string,
  reason: string,
  adminUser: ActingAdmin
): Promise<void> {
  await writeDb((db) => {
    const admin = assertCan(db, adminUser, 'applications.decide');
    const emp = findEmployee(db, applicationId);
    const timestamp = nowIso();
    Object.assign(emp, {
      status: 'Rejected',
      rejectionReason: reason,
      reviewedAt: timestamp,
      reviewedBy: admin.uid,
      updatedAt: timestamp,
    });
    pushHistory(db, { applicationId, actionType: 'rejected', adminUid: admin.uid, adminEmail: admin.email, timestamp, reason });
    pushAudit(db, 'APPLICATION_REJECTED', applicationId, `Application rejected by ${admin.email}. Reason: ${reason}`, admin.email);
  });
}

export async function requestApplicationCorrection(
  applicationId: string,
  correctionNotes: string,
  adminUser: ActingAdmin
): Promise<void> {
  await writeDb((db) => {
    const admin = assertCan(db, adminUser, 'applications.correct');
    const emp = findEmployee(db, applicationId);
    const timestamp = nowIso();
    Object.assign(emp, {
      status: 'Correction Requested',
      correctionNotes,
      reviewedAt: timestamp,
      reviewedBy: admin.uid,
      updatedAt: timestamp,
    });
    pushHistory(db, {
      applicationId,
      actionType: 'correction_requested',
      adminUid: admin.uid,
      adminEmail: admin.email,
      timestamp,
      reason: correctionNotes,
    });
    pushAudit(db, 'CORRECTION_REQUESTED', applicationId, `Correction requested by ${admin.email}: "${correctionNotes}"`, admin.email);
  });
}

export async function editEmployeeInformation(
  applicationId: string,
  updatedFields: Partial<EmployeeApplication>,
  reason: string,
  adminUser: ActingAdmin
): Promise<void> {
  await writeDb((db) => {
    const admin = assertCan(db, adminUser, 'applications.edit');
    const emp = findEmployee(db, applicationId);
    const timestamp = nowIso();

    // Field-level diff for the audit trail
    const changes: Record<string, { from: any; to: any }> = {};
    for (const [key, val] of Object.entries(updatedFields)) {
      if ((emp as any)[key] !== val) changes[key] = { from: (emp as any)[key], to: val };
    }
    Object.assign(emp, updatedFields, { updatedAt: timestamp });

    pushHistory(db, {
      applicationId,
      actionType: 'edited',
      adminUid: admin.uid,
      adminEmail: admin.email,
      timestamp,
      reason: reason || 'Administrative record correction',
      changes,
    });
    pushAudit(
      db,
      'EMPLOYEE_EDITED',
      applicationId,
      `Employee information edited by ${admin.email}. Modified fields: ${Object.keys(changes).join(', ') || 'none'}`,
      admin.email,
      { changes }
    );
  });
}

// ----------------- SETTINGS -----------------

export async function getCompanySettings(): Promise<CompanySettings> {
  return readDb((db) => db.settings);
}

export async function updateCompanySettings(settings: Partial<CompanySettings>, actorEmail: string): Promise<void> {
  await writeDb((db) => {
    assertCan(db, { email: actorEmail }, 'settings.manage');
    // The business mode has its own function (it also swaps the document checklist)
    const { businessMode: _m, ...rest } = settings;
    Object.assign(db.settings, rest);
    pushAudit(db, 'SETTINGS_UPDATED', 'settings/company', `Company settings updated by ${actorEmail}`, actorEmail);
  });
}

/**
 * Switch between overseas recruitment and India hiring. Swaps the document
 * checklist; candidate records and agreements of the other mode are kept and
 * reappear when switching back.
 */
export async function setBusinessMode(mode: BusinessMode, actorEmail: string): Promise<void> {
  await writeDb((db) => {
    assertCan(db, { email: actorEmail }, 'settings.manage');
    if (modeOf(db) === mode) return;
    db.settings.businessMode = mode;
    db.settings.documentRequirements = structuredClone(DOC_REQUIREMENTS_BY_MODE[mode]);
    pushAudit(
      db,
      'SETTINGS_UPDATED',
      'settings/company',
      `Business mode changed to ${mode === 'domestic' ? 'Company / Startup (India hiring)' : 'Overseas Recruitment Agency'} by ${actorEmail}`,
      actorEmail
    );
  });
}

// ----------------- DATABASE (super admin only) -----------------

export async function resetDatabaseAs(actor: ActingAdmin): Promise<void> {
  await readDb((db) => assertCan(db, actor, 'database.manage'));
  await resetDatabase();
}

export async function exportDatabaseAs(actor: ActingAdmin) {
  await readDb((db) => assertCan(db, actor, 'database.manage'));
  const data = await exportDatabase();
  // Never hand out password hashes in an export
  return { ...data, admins: data.admins.map(stripPassword) };
}

// ----------------- ADMIN USERS & LOCAL SIGN-IN -----------------

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  return readDb((db) => db.admins.map(stripPassword));
}

/**
 * Create or update a staff/admin account. New accounts need a password;
 * existing ones keep theirs unless a new one is given. Operations Admins can
 * only manage staff-portal roles, and nobody can change their own role.
 */
export async function saveAdminUser(admin: AdminUser, actorEmail: string, password?: string): Promise<void> {
  // Hash outside the write so the database queue is not held during key derivation
  const passwordHash = password ? await hashPassword(password) : undefined;
  await writeDb((db) => {
    const actor = assertCan(db, { email: actorEmail }, 'staff.manage');
    const allowed = assignableRoles(actor.role);
    if (!allowed.includes(admin.role)) {
      throw new Error(`As ${ROLE_INFO[actor.role].label} you cannot assign the ${ROLE_INFO[admin.role].label} role.`);
    }
    const email = admin.email.trim().toLowerCase();
    const existing = db.admins.find((a) => a.uid === admin.uid || a.email.toLowerCase() === email);
    if (existing) {
      if (!allowed.includes(existing.role)) throw new Error('You cannot edit this account.');
      if (existing.uid === actor.uid && existing.role !== admin.role) throw new Error('You cannot change your own role.');
      Object.assign(existing, { name: admin.name, role: admin.role, status: admin.status }, passwordHash ? { passwordHash } : {});
    } else {
      if (!passwordHash) throw new Error('Please set a password for the new account.');
      db.admins.push({ ...admin, email, passwordHash });
    }
    pushAudit(db, 'SETTINGS_UPDATED', `admins/${admin.uid}`, `Account ${email} (${ROLE_INFO[admin.role].label}) saved by ${actorEmail}`, actorEmail);
  });
}

/** Suspend or re-activate an account */
export async function setAdminStatus(uid: string, status: 'active' | 'suspended', actorEmail: string): Promise<void> {
  await writeDb((db) => {
    const actor = assertCan(db, { email: actorEmail }, 'staff.manage');
    const target = db.admins.find((a) => a.uid === uid);
    if (!target) throw new Error('Account not found.');
    if (target.uid === actor.uid) throw new Error('You cannot suspend your own account.');
    if (!assignableRoles(actor.role).includes(target.role)) throw new Error('You cannot change this account.');
    target.status = status;
    pushAudit(db, 'SETTINGS_UPDATED', `admins/${uid}`, `Account ${target.email} ${status === 'active' ? 're-activated' : 'suspended'} by ${actorEmail}`, actorEmail);
  });
}

/** Set a new password for someone else's account (e.g. they forgot it) */
export async function resetAdminPassword(uid: string, newPassword: string, actorEmail: string): Promise<void> {
  if (newPassword.length < 6) throw new Error('The new password must be at least 6 characters.');
  const passwordHash = await hashPassword(newPassword);
  await writeDb((db) => {
    const actor = assertCan(db, { email: actorEmail }, 'staff.manage');
    const target = db.admins.find((a) => a.uid === uid);
    if (!target) throw new Error('Account not found.');
    if (!assignableRoles(actor.role).includes(target.role)) throw new Error('You cannot change this account.');
    target.passwordHash = passwordHash;
    pushAudit(db, 'SETTINGS_UPDATED', `admins/${uid}`, `Password reset for ${target.email} by ${actorEmail}`, actorEmail);
  });
}

/** Anyone can change their own password after confirming the current one */
export async function changeOwnPassword(uid: string, currentPassword: string, newPassword: string): Promise<void> {
  if (newPassword.length < 6) throw new Error('The new password must be at least 6 characters.');
  const passwordHash = await hashPassword(newPassword);
  await writeDb(async (db) => {
    const me = db.admins.find((a) => a.uid === uid && a.status === 'active');
    if (!me) throw new Error('Your account is not active.');
    if (!(await verifyPassword(currentPassword, me.passwordHash))) throw new Error('Your current password is incorrect.');
    me.passwordHash = passwordHash;
    pushAudit(db, 'SETTINGS_UPDATED', `admins/${uid}`, `Password changed by ${me.email}`, me.email);
  });
}

/**
 * Local sign-in. Username can be the full email or the part before "@"
 * (e.g. "admin" for admin@apexmanpower.com).
 */
export async function authenticateAdmin(
  username: string,
  password: string,
  portal?: Portal,
  /** Position the person selected; must match the account's role */
  position?: AdminRole
): Promise<AdminUser> {
  const user = username.trim().toLowerCase();
  return writeDb(async (db) => {
    const admin = db.admins.find((a) => a.email.toLowerCase() === user || a.email.toLowerCase().split('@')[0] === user);
    if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
      throw new Error('Incorrect username or password.');
    }
    if (admin.status !== 'active') throw new Error('This account is suspended. Please contact your administrator.');
    if (portal && portalOf(admin.role) !== portal) {
      throw new Error(
        portal === 'admin'
          ? 'This is a staff account. Please use Staff Login.'
          : 'This is an administrator account. Please use Administrator Login.'
      );
    }
    if (position && admin.role !== position) {
      throw new Error(
        `This account is registered as ${ROLE_INFO[admin.role].label}, not ${ROLE_INFO[position].label}. ` +
          `Please select “${ROLE_INFO[admin.role].label}” as your position.`
      );
    }
    admin.lastLoginAt = nowIso();
    pushAudit(db, 'ADMIN_LOGIN', admin.uid, `Signed in to the ${portalOf(admin.role) === 'admin' ? 'Admin Console' : 'Staff Workspace'} (${admin.email})`, admin.email);
    return stripPassword(admin);
  });
}

/** Re-checks a saved session against the database (account may be removed or suspended). */
export async function getActiveAdmin(uid: string): Promise<AdminUser | null> {
  return readDb((db) => {
    const admin = db.admins.find((a) => a.uid === uid && a.status === 'active');
    return admin ? stripPassword(admin) : null;
  });
}

// ----------------- DPDP RECORDS (consents, data requests, grievances) -----------------

export async function fetchConsents(applicationId?: string): Promise<ConsentRecord[]> {
  return readDb((db) => (applicationId ? db.consents.filter((c) => c.applicationId === applicationId) : db.consents));
}

export async function fetchDataRequests(): Promise<DataRequest[]> {
  return readDb((db) => {
    const ids = idsInMode(db);
    return db.dataRequests.filter((r) => ids.has(r.applicationId)).sort((a, b) => b.raisedAt.localeCompare(a.raisedAt));
  });
}

export async function fetchGrievances(): Promise<Grievance[]> {
  return readDb((db) => {
    const ids = idsInMode(db);
    return db.grievances.filter((g) => ids.has(g.applicationId)).sort((a, b) => b.raisedAt.localeCompare(a.raisedAt));
  });
}

type RequestKind = 'dataRequest' | 'grievance';

function findRequest(db: MockDatabase, kind: RequestKind, id: string): DataRequest | Grievance {
  const item =
    kind === 'dataRequest'
      ? db.dataRequests.find((r) => r.requestId === id)
      : db.grievances.find((g) => g.grievanceId === id);
  if (!item) throw new Error('Request not found.');
  return item;
}

/**
 * Assign a data-rights request or grievance. Staff may take unassigned items
 * for themselves; assigning to someone else needs "staff.manage" (admins).
 */
export async function assignRequest(kind: RequestKind, id: string, assigneeEmail: string, actorEmail: string): Promise<void> {
  await writeDb((db) => {
    const actor = assertCan(db, { email: actorEmail }, 'requests.handle');
    const item = findRequest(db, kind, id);
    const toSelf = assigneeEmail.toLowerCase() === actor.email.toLowerCase();
    if (!toSelf && !can(actor, 'staff.manage')) throw new Error('Only an administrator can assign work to someone else.');
    if (toSelf && item.assignedTo && item.assignedTo !== actor.email && !can(actor, 'staff.manage')) {
      throw new Error(`This is already assigned to ${item.assignedTo}.`);
    }
    const assignee = db.admins.find((a) => a.email.toLowerCase() === assigneeEmail.toLowerCase() && a.status === 'active');
    if (!assignee || !can(assignee, 'requests.handle')) throw new Error('That person cannot handle requests.');
    item.assignedTo = assignee.email;
    pushAudit(db, 'SETTINGS_UPDATED', id, `${kind === 'grievance' ? 'Grievance' : 'Data request'} ${id} assigned to ${assignee.email} by ${actor.email}`, actor.email);
  });
}

/** Move a request forward. Staff can only act on items assigned to them. */
export async function updateRequestStatus(kind: RequestKind, id: string, done: boolean, note: string, actorEmail: string): Promise<void> {
  await writeDb((db) => {
    const actor = assertCan(db, { email: actorEmail }, 'requests.handle');
    const item = findRequest(db, kind, id);
    if (item.assignedTo && item.assignedTo !== actor.email && !can(actor, 'staff.manage')) {
      throw new Error(`Only ${item.assignedTo} or an administrator can update this.`);
    }
    const now = nowIso();
    if (kind === 'grievance') {
      const g = item as Grievance;
      g.acknowledgedAt ??= now;
      g.status = done ? 'Resolved' : 'Acknowledged';
      if (done) Object.assign(g, { resolvedAt: now, resolution: note || 'Resolved.', handledBy: actor.email });
    } else {
      const r = item as DataRequest;
      r.status = done ? 'Closed' : 'In progress';
      if (done) Object.assign(r, { resolvedAt: now, handledBy: actor.email });
    }
    item.assignedTo ??= actor.email;
    pushAudit(db, 'SETTINGS_UPDATED', id, `${kind === 'grievance' ? 'Grievance' : 'Data request'} ${id} ${done ? 'closed' : 'marked in progress'} by ${actor.email}${note ? `: ${note}` : ''}`, actor.email);
  });
}

// ----------------- WORK SUMMARIES (dashboards) -----------------

/** Recent review actions in the current mode, newest first (for team and "my work" views) */
export async function fetchRecentActivity(days = 30, byEmail?: string): Promise<ApprovalHistoryItem[]> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  return readDb((db) => {
    const ids = idsInMode(db);
    return db.approvalHistory.filter(
      (h) => ids.has(h.applicationId) && h.timestamp >= since && !!h.adminEmail && (!byEmail || h.adminEmail === byEmail)
    );
  });
}

export type { RequestKind };
