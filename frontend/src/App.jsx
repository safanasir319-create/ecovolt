import { Routes, Route } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

import PublicLayout from "./layouts/PublicLayout.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import AuditorLayout from "./layouts/AuditorLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";

import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import RoleRoute from "./routes/RoleRoute.jsx";

import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import EnergyPage from "./pages/EnergyPage.jsx";
import BillsPage from "./pages/BillsPage.jsx";
import BillUploadPage from "./pages/BillUploadPage.jsx";
import AppliancesPage from "./pages/AppliancesPage.jsx";
import PredictionsPage from "./pages/PredictionsPage.jsx";
import SolarPage from "./pages/SolarPage.jsx";
import LoadSheddingPage from "./pages/LoadSheddingPage.jsx";
import AIAdvisorPage from "./pages/AIAdvisorPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AuditorDashboardPage from "./pages/AuditorDashboardPage.jsx";
import AuditorVerificationsPage from "./pages/AuditorVerificationsPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AdminUsersPage from "./pages/AdminUsersPage.jsx";
import AdminAnalyticsPage from "./pages/AdminAnalyticsPage.jsx";
import AdminAuditLogsPage from "./pages/AdminAuditLogsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
        </Route>

        {/* Auth */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Authenticated app - any role */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/energy" element={<EnergyPage />} />
            <Route path="/bills" element={<BillsPage />} />
            <Route path="/bills/upload" element={<BillUploadPage />} />
            <Route path="/appliances" element={<AppliancesPage />} />
            <Route path="/predictions" element={<PredictionsPage />} />
            <Route path="/solar" element={<SolarPage />} />
            <Route path="/load-shedding" element={<LoadSheddingPage />} />
            <Route path="/ai-advisor" element={<AIAdvisorPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Auditor + Admin only */}
            <Route element={<RoleRoute allowedRoles={["auditor", "admin"]} />}>
              <Route path="/auditor" element={<AuditorLayout />}>
                <Route index element={<AuditorDashboardPage />} />
                <Route path="verifications" element={<AuditorVerificationsPage />} />
              </Route>
            </Route>

            {/* Admin only */}
            <Route element={<RoleRoute allowedRoles={["admin"]} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
              </Route>
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  );
}
