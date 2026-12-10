/**
 * Application root: providers and the route table.
 * Layouts live in src/layouts, pages in src/pages (loaded on demand).
 */
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { SettingsProvider } from '../context/SettingsContext';
import { BareLayout, PublicLayout } from '../layouts/PublicLayout';
import { ConsoleLayout } from '../layouts/ConsoleLayout';
import { ScrollManager } from './ScrollManager';
import { page } from './routes/lazyPages';

// ---------------------------------------------------------------------------
// Pages load on demand (see app/routes/lazyPages.ts); layouts stay loaded.
// ---------------------------------------------------------------------------
const LandingPage = page('landing', 'LandingPage');
const RegisterPage = page('register', 'RegisterPage');
const ConfirmationPage = page('confirmation', 'ConfirmationPage');
const StatusLookupPage = page('status', 'StatusLookupPage');
const CompliancePage = page('compliancePublic', 'CompliancePage');
const LoginChooser = page('loginChooser', 'LoginChooser');
const PortalLoginPage = page('portalLogin', 'PortalLoginPage');
const DashboardOverview = page('dashboard', 'DashboardOverview');
const StaffHome = page('staffHome', 'StaffHome');
const EmployeeManagement = page('employees', 'EmployeeManagement');
const ApplicationDetailView = page('employeeDetail', 'ApplicationDetailView');
const ComplianceManagement = page('agreements', 'ComplianceManagement');
const RequestsView = page('requests', 'RequestsView');
const StaffAccountsView = page('staffAccounts', 'StaffAccountsView');
const AuditLogsView = page('auditLogs', 'AuditLogsView');
const AdminSettingsView = page('settings', 'AdminSettingsView');
const ProfileView = page('profile', 'ProfileView');

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <AuthProvider>
        <SettingsProvider>
          <Routes>
            {/* Public website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/confirmation" element={<ConfirmationPage />} />
              <Route path="/status" element={<StatusLookupPage />} />
              <Route path="/compliance" element={<CompliancePage />} />
              <Route path="/login" element={<LoginChooser />} />
            </Route>

            {/* Sign-in pages (full screen) */}
            <Route element={<BareLayout />}>
              <Route path="/admin/login" element={<PortalLoginPage portal="admin" />} />
              <Route path="/staff/login" element={<PortalLoginPage portal="staff" />} />
            </Route>

            {/* Administrator Login → Admin Console */}
            <Route path="/admin" element={<ConsoleLayout portal="admin" />}>
              <Route index element={<DashboardOverview />} />
              <Route path="employees" element={<EmployeeManagement />} />
              <Route path="employees/:id" element={<ApplicationDetailView />} />
              <Route path="compliance" element={<ComplianceManagement />} />
              <Route path="requests" element={<RequestsView />} />
              <Route path="staff-accounts" element={<StaffAccountsView />} />
              <Route path="audit-logs" element={<AuditLogsView />} />
              <Route path="settings" element={<AdminSettingsView />} />
              <Route path="profile" element={<ProfileView />} />
            </Route>

            {/* Staff Login → Staff Workspace */}
            <Route path="/staff" element={<ConsoleLayout portal="staff" />}>
              <Route index element={<StaffHome />} />
              <Route path="employees" element={<EmployeeManagement />} />
              <Route path="employees/:id" element={<ApplicationDetailView />} />
              <Route path="compliance" element={<ComplianceManagement />} />
              <Route path="requests" element={<RequestsView />} />
              <Route path="audit-logs" element={<AuditLogsView />} />
              <Route path="profile" element={<ProfileView />} />
            </Route>

            {/* Unknown address → home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
