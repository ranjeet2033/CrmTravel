import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Loader2 } from 'lucide-react';
import PwaInstallBanner from './components/common/PwaInstallBanner';
import { useAuthStore } from './store/authStore';
import { useMeQuery } from './api/useFoundationApi';
import LoginScreen from './components/auth/LoginScreen';
import RequirePermission from './components/auth/RequirePermission';
import AppShell from './components/foundation/AppShell';
import EmptyState from './components/common/EmptyState';

const DashboardView = lazy(() => import('./components/foundation/DashboardView'));
const LeadsView = lazy(() => import('./components/leads/LeadsView'));
const LeadWorkspaceView = lazy(() => import('./components/leads/LeadWorkspaceView'));
const PackagesView = lazy(() => import('./components/packages/PackagesView'));
const QuotationsView = lazy(() => import('./components/quotations/QuotationsView'));
const QuotationBuilderView = lazy(() => import('./components/quotations/QuotationBuilderView'));
const DocumentItineraryView = lazy(() => import('./components/ai-tools/DocumentItineraryView'));
const BusinessCardScannerView = lazy(() => import('./components/ai-tools/BusinessCardScannerView'));
const AiSettingsPanel = lazy(() => import('./components/ai-tools/AiSettingsPanel'));
const BookingsView = lazy(() => import('./components/bookings/BookingsView'));
const OperationsView = lazy(() => import('./components/operations/OperationsView'));
const FleetManagementView = lazy(() => import('./components/fleet/FleetManagementView'));
const AccountingView = lazy(() => import('./components/accounting/AccountingView'));
const GstInvoicingView = lazy(() => import('./components/accounting/GstInvoicingView'));
const SettlementView = lazy(() => import('./components/accounting/SettlementView'));
const ReportsView = lazy(() => import('./components/analytics/ReportsView'));
const CommunicationsView = lazy(() => import('./components/whatsapp/CommunicationsView'));
const HrView = lazy(() => import('./components/hr/HrView'));
const SupportTicketsView = lazy(() => import('./components/portal/SupportTicketsView'));
const B2bPortalLayout = lazy(() => import('./components/portal/B2bPortalLayout'));
const B2bLoginPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bLoginPage })));
const B2bDashboardPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bDashboardPage })));
const B2bNewEnquiryPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bNewEnquiryPage })));
const B2bEnquiriesPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bEnquiriesPage })));
const B2bQuotationsPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bQuotationsPage })));
const B2bBookingsPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bBookingsPage })));
const B2bInvoicesPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bInvoicesPage })));
const B2bPaymentsPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bPaymentsPage })));
const B2bLedgerPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bLedgerPage })));
const B2bDocumentsPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bDocumentsPage })));
const B2bSupportPage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bSupportPage })));
const B2bProfilePage = lazy(() => import('./components/portal/B2bPortalPages').then((m) => ({ default: m.B2bProfilePage })));
const B2cPortalLayout = lazy(() => import('./components/portal/B2cPortalLayout'));
const B2cAuthPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cAuthPage })));
const B2cDashboardPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cDashboardPage })));
const B2cProfilePage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cProfilePage })));
const B2cEnquiriesPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cEnquiriesPage })));
const B2cQuotationsPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cQuotationsPage })));
const B2cBookingsPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cBookingsPage })));
const B2cPaymentsPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cPaymentsPage })));
const B2cDocumentsPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cDocumentsPage })));
const B2cSupportPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cSupportPage })));
const B2cFeedbackPage = lazy(() => import('./components/portal/B2cPortalPages').then((m) => ({ default: m.B2cFeedbackPage })));
const AgentsView = lazy(() => import('./components/agents/AgentsView'));
const CustomersView = lazy(() => import('./components/customers/CustomersView'));
const VendorsView = lazy(() => import('./components/vendors/VendorsView'));
const SupplyMastersView = lazy(() => import('./components/vendors/SupplyMastersView'));
const UsersView = lazy(() => import('./components/foundation/UsersView'));
const RolesPermissionsView = lazy(() => import('./components/foundation/RolesPermissionsView'));
const CompanyProfileView = lazy(() => import('./components/foundation/CompanyProfileView'));
const NumberingView = lazy(() => import('./components/foundation/NumberingView'));
const ApprovalLimitsView = lazy(() => import('./components/foundation/ApprovalLimitsView'));
const AuditLogsView = lazy(() => import('./components/foundation/AuditLogsView'));
const SystemHealthView = lazy(() => import('./components/foundation/SystemHealthView'));
const IntegrationSettingsView = lazy(() => import('./components/foundation/IntegrationSettingsView'));
const LeadIntegrationsView = lazy(() => import('./components/foundation/LeadIntegrationsView'));
const WebsiteManagementView = lazy(() => import('./components/foundation/WebsiteManagementView'));
const MarketingView = lazy(() => import('./components/marketing/MarketingView'));
const PublicLandingPageView = lazy(() => import('./components/marketing/PublicLandingPageView'));
const SaasAdminView = lazy(() => import('./components/saas/SaasAdminView'));
const BillingView = lazy(() => import('./components/saas/BillingView'));
const SaasSignupView = lazy(() => import('./components/saas/SaasSignupView'));
const SettingsHubView = lazy(() => import('./components/foundation/SettingsHubView'));

function ModuleStageStub({ title, step }: { title: string; step: string }) {
  const theme = useAuthStore((s) => s.theme);
  return (
    <EmptyState
      title={title}
      description={`Module shell ready. Full implementation scheduled in ${step}.`}
      theme={theme}
    />
  );
}

function PageLoader() {
  return (
    <div className="py-20 flex items-center justify-center gap-2 text-xs text-slate-400">
      <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
      <span>Loading module...</span>
    </div>
  );
}

export default function App() {
  const { isAuthenticated, theme, fontScale, toasts, removeToast, setUser, can } = useAuthStore();
  const meQuery = useMeQuery(isAuthenticated);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-font-scale', fontScale);
  }, [theme, fontScale]);

  useEffect(() => {
    if (meQuery.data?.data) {
      setUser(meQuery.data.data);
    }
  }, [meQuery.data, setUser]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-xl shadow-2xl border flex items-center justify-between gap-3 text-xs font-medium ${
              toast.type === 'success'
                ? theme === 'dark'
                  ? 'bg-emerald-950/95 border-emerald-800 text-emerald-200'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : toast.type === 'error'
                ? theme === 'dark'
                  ? 'bg-rose-950/95 border-rose-800 text-rose-200'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
                : theme === 'dark'
                ? 'bg-slate-900/95 border-slate-700 text-slate-100'
                : 'bg-white border-slate-300 text-slate-900'
            }`}
          >
            <span>{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer">✕</button>
          </div>
        ))}
      </div>

      <BrowserRouter>
        {!isAuthenticated ? (
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/signup" element={<SaasSignupView />} />
              <Route path="/lp/:slug" element={<PublicLandingPageView />} />
              <Route path="/agent/login" element={<B2bLoginPage />} />
              <Route path="/agent/*" element={<Navigate to="/agent/login" replace />} />
              <Route path="/customer/login" element={<B2cAuthPage />} />
              <Route path="/customer/*" element={<Navigate to="/customer/login" replace />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Suspense>
        ) : (
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/agent/login" element={can('b2b_portal', 'view') ? <Navigate to="/agent/dashboard" replace /> : <B2bLoginPage />} />
              <Route path="/lp/:slug" element={<PublicLandingPageView />} />
              <Route path="/customer/login" element={can('b2c_portal', 'view') ? <Navigate to="/customer/dashboard" replace /> : <B2cAuthPage />} />
              <Route path="/agent" element={<RequirePermission module="b2b_portal" action="view"><B2bPortalLayout /></RequirePermission>}>
                <Route path="dashboard" element={<B2bDashboardPage />} />
                <Route path="enquiries/new" element={<B2bNewEnquiryPage />} />
                <Route path="enquiries" element={<B2bEnquiriesPage />} />
                <Route path="quotations" element={<B2bQuotationsPage />} />
                <Route path="bookings" element={<B2bBookingsPage />} />
                <Route path="invoices" element={<B2bInvoicesPage />} />
                <Route path="payments" element={<B2bPaymentsPage />} />
                <Route path="ledger" element={<B2bLedgerPage />} />
                <Route path="documents" element={<B2bDocumentsPage />} />
                <Route path="support" element={<B2bSupportPage />} />
                <Route path="profile" element={<B2bProfilePage />} />
              </Route>
              <Route path="/customer" element={<RequirePermission module="b2c_portal" action="view"><B2cPortalLayout /></RequirePermission>}>
                <Route path="dashboard" element={<B2cDashboardPage />} />
                <Route path="profile" element={<B2cProfilePage />} />
                <Route path="enquiries" element={<B2cEnquiriesPage />} />
                <Route path="quotations" element={<B2cQuotationsPage />} />
                <Route path="bookings" element={<B2cBookingsPage />} />
                <Route path="payments" element={<B2cPaymentsPage />} />
                <Route path="documents" element={<B2cDocumentsPage />} />
                <Route path="support" element={<B2cSupportPage />} />
                <Route path="feedback" element={<B2cFeedbackPage />} />
              </Route>
              <Route element={<AppShell />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/login" element={<Navigate to="/dashboard" replace />} />
                <Route
                  path="/dashboard"
                  element={
                    <RequirePermission module="dashboard" action="view">
                      <DashboardView />
                    </RequirePermission>
                  }
                />
                {/* TODO(step 3-13): module route placeholders */}
                <Route path="/leads" element={<RequirePermission module="leads" action="view"><LeadsView /></RequirePermission>} />
                <Route path="/leads/:id" element={<RequirePermission module="leads" action="view"><LeadWorkspaceView /></RequirePermission>} />
                <Route path="/packages" element={<RequirePermission module="packages" action="view"><PackagesView /></RequirePermission>} />
                <Route path="/quotations" element={<RequirePermission module="quotations" action="view"><QuotationsView /></RequirePermission>} />
                <Route path="/quotations/:id" element={<RequirePermission module="quotations" action="view"><QuotationBuilderView /></RequirePermission>} />
                <Route path="/ai/itinerary-generator" element={<RequirePermission module="quotations" action="create"><DocumentItineraryView /></RequirePermission>} />
                <Route path="/ai/card-scanner" element={<RequirePermission module="leads" action="create"><BusinessCardScannerView /></RequirePermission>} />
                <Route path="/ai/settings" element={<RequirePermission module="company" action="edit"><AiSettingsPanel /></RequirePermission>} />
                <Route path="/bookings" element={<RequirePermission module="bookings" action="view"><BookingsView /></RequirePermission>} />
                <Route path="/operations" element={<RequirePermission module="bookings" action="view"><OperationsView /></RequirePermission>} />
                <Route path="/fleet" element={<RequirePermission module="suppliers" action="view"><FleetManagementView /></RequirePermission>} />
                <Route path="/agents" element={<RequirePermission module="agents" action="view"><AgentsView /></RequirePermission>} />
                <Route path="/customers" element={<RequirePermission module="customers" action="view"><CustomersView /></RequirePermission>} />
                <Route path="/vendors" element={<RequirePermission module="suppliers" action="view"><VendorsView /></RequirePermission>} />
                <Route path="/masters" element={<RequirePermission module="suppliers" action="view"><SupplyMastersView /></RequirePermission>} />
                <Route path="/accounting" element={<RequirePermission module="invoices" action="view"><AccountingView /></RequirePermission>} />
            <Route path="/gst" element={<RequirePermission module="invoices" action="view"><GstInvoicingView /></RequirePermission>} />
            <Route path="/settlement" element={<RequirePermission module="invoices" action="view"><SettlementView /></RequirePermission>} />
                <Route path="/communication" element={<RequirePermission module="leads" action="view"><CommunicationsView /></RequirePermission>} />
                <Route path="/marketing" element={<RequirePermission module="leads" action="view"><MarketingView /></RequirePermission>} />
                <Route path="/hr" element={<RequirePermission module="users" action="view"><HrView /></RequirePermission>} />
                <Route path="/support-tickets" element={<RequirePermission module="leads" action="view"><SupportTicketsView /></RequirePermission>} />
                <Route path="/reports" element={<RequirePermission module="reports" action="view"><ReportsView /></RequirePermission>} />

                {/* Step 1 Foundation Admin Routes */}
                <Route path="/settings" element={<SettingsHubView />} />
                <Route path="/users" element={<RequirePermission module="users" action="view"><UsersView /></RequirePermission>} />
                <Route path="/roles" element={<RequirePermission module="roles" action="view"><RolesPermissionsView /></RequirePermission>} />
                <Route path="/company" element={<RequirePermission module="company" action="view"><CompanyProfileView /></RequirePermission>} />
                <Route path="/numbering" element={<RequirePermission module="numbering" action="view"><NumberingView /></RequirePermission>} />
                <Route path="/approval-limits" element={<RequirePermission module="approval_limits" action="view"><ApprovalLimitsView /></RequirePermission>} />
                <Route path="/audit-logs" element={<RequirePermission module="audit_logs" action="view"><AuditLogsView /></RequirePermission>} />
                <Route path="/system-health" element={<RequirePermission module="system_health" action="view"><SystemHealthView /></RequirePermission>} />
                <Route path="/integrations" element={<RequirePermission module="company" action="view"><IntegrationSettingsView /></RequirePermission>} />
                <Route path="/lead-integrations" element={<RequirePermission module="company" action="view"><LeadIntegrationsView /></RequirePermission>} />
                <Route path="/website" element={<RequirePermission module="company" action="view"><WebsiteManagementView /></RequirePermission>} />
                <Route path="/billing" element={<RequirePermission module="company" action="view"><BillingView /></RequirePermission>} />
                <Route path="/saas-admin" element={<RequirePermission module="company" action="edit" platformAdminOnly><SaasAdminView /></RequirePermission>} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </Suspense>
        )}
      </BrowserRouter>
      <PwaInstallBanner />
    </MotionConfig>
  );
}
