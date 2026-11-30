import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/common/UI';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { PublicActivitiesPage } from './pages/public/PublicActivitiesPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';

// Senior Dashboard Pages
import { SeniorOverview } from './pages/senior/SeniorOverview';
import { SeniorActivities } from './pages/senior/SeniorActivities';
import { SeniorGroups } from './pages/senior/SeniorGroups';
import { SeniorBookings } from './pages/senior/SeniorBookings';
import { SeniorProfile } from './pages/senior/SeniorProfile';
import { SeniorMedications } from './pages/senior/SeniorMedications';
import { SeniorMessages } from './pages/senior/SeniorMessages';
import { SeniorNotifications } from './pages/senior/SeniorNotifications';
import { SeniorSOS } from './pages/senior/SeniorSOS';
import { SeniorSettings } from './pages/senior/SeniorSettings';

// Family Dashboard Pages
import { FamilyOverview } from './pages/family/FamilyOverview';
import { FamilySeniorProfile } from './pages/family/FamilySeniorProfile';
import { FamilyActivities } from './pages/family/FamilyActivities';
import { FamilyBookings } from './pages/family/FamilyBookings';
import { FamilyLiveUpdates } from './pages/family/FamilyLiveUpdates';
import { FamilyCaretaker } from './pages/family/FamilyCaretaker';
import { FamilyMedications } from './pages/family/FamilyMedications';
import { FamilyMessages } from './pages/family/FamilyMessages';

// Caretaker Dashboard Pages
import { CaretakerOverview } from './pages/caretaker/CaretakerOverview';
import { CaretakerGroups } from './pages/caretaker/CaretakerGroups';
import { CaretakerTrips } from './pages/caretaker/CaretakerTrips';
import { CaretakerMedications } from './pages/caretaker/CaretakerMedications';
import { CaretakerMessages } from './pages/caretaker/CaretakerMessages';
import { CaretakerSOS } from './pages/caretaker/CaretakerSOS';
import { CaretakerProfile } from './pages/caretaker/CaretakerProfile';

// Driver Dashboard Pages
import { DriverOverview } from './pages/driver/DriverOverview';
import { DriverNavigation } from './pages/driver/DriverNavigation';
import { DriverRequests } from './pages/driver/DriverRequests';
import { DriverProfile } from './pages/driver/DriverProfile';

// Admin Dashboard Pages
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminCaretakerVerification } from './pages/admin/AdminCaretakerVerification';
import { AdminActivities } from './pages/admin/AdminActivities';
import { AdminGroups } from './pages/admin/AdminGroups';
import { AdminBookingsPayments } from './pages/admin/AdminBookingsPayments';
import { AdminTransport } from './pages/admin/AdminTransport';
import { AdminSOS } from './pages/admin/AdminSOS';
import { AdminReports } from './pages/admin/AdminReports';
import { AdminSettings } from './pages/admin/AdminSettings';

function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="ec-card p-10 text-center max-w-md space-y-4">
        <p className="font-heading font-bold text-5xl text-primary">404</p>
        <h1 className="font-heading font-bold text-2xl text-ink">Page Not Found</h1>
        <p className="text-sm text-ink-muted">
          The page you are looking for doesn’t exist or may have moved.
        </p>
        <Link to="/" className="ec-btn-primary inline-flex">
          Return to ElderConnect Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ToastContainer />
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/activities" element={<PublicActivitiesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Senior Dashboard Routes */}
          <Route
            path="/senior"
            element={
              <ProtectedRoute allowedRole="senior">
                <DashboardLayout role="senior" />
              </ProtectedRoute>
            }
          >
            <Route index element={<SeniorOverview />} />
            <Route path="activities" element={<SeniorActivities />} />
            <Route path="groups" element={<SeniorGroups />} />
            <Route path="bookings" element={<SeniorBookings />} />
            <Route path="profile" element={<SeniorProfile />} />
            <Route path="medications" element={<SeniorMedications />} />
            <Route path="messages" element={<SeniorMessages />} />
            <Route path="notifications" element={<SeniorNotifications role="senior" />} />
            <Route path="sos" element={<SeniorSOS />} />
            <Route path="settings" element={<SeniorSettings />} />
          </Route>

          {/* Family Dashboard Routes */}
          <Route
            path="/family"
            element={
              <ProtectedRoute allowedRole="family">
                <DashboardLayout role="family" />
              </ProtectedRoute>
            }
          >
            <Route index element={<FamilyOverview />} />
            <Route path="senior-profile" element={<FamilySeniorProfile />} />
            <Route path="activities" element={<FamilyActivities />} />
            <Route path="bookings" element={<FamilyBookings />} />
            <Route path="live-updates" element={<FamilyLiveUpdates />} />
            <Route path="caretaker" element={<FamilyCaretaker />} />
            <Route path="medications" element={<FamilyMedications />} />
            <Route path="messages" element={<FamilyMessages />} />
          </Route>

          {/* Caretaker Dashboard Routes */}
          <Route
            path="/caretaker"
            element={
              <ProtectedRoute allowedRole="caretaker">
                <DashboardLayout role="caretaker" />
              </ProtectedRoute>
            }
          >
            <Route index element={<CaretakerOverview />} />
            <Route path="groups" element={<CaretakerGroups />} />
            <Route path="trips" element={<CaretakerTrips />} />
            <Route path="medications" element={<CaretakerMedications />} />
            <Route path="messages" element={<CaretakerMessages />} />
            <Route path="sos" element={<CaretakerSOS />} />
            <Route path="profile" element={<CaretakerProfile />} />
          </Route>

          {/* Driver Dashboard Routes */}
          <Route
            path="/driver"
            element={
              <ProtectedRoute allowedRole="driver">
                <DashboardLayout role="driver" />
              </ProtectedRoute>
            }
          >
            <Route index element={<DriverOverview />} />
            <Route path="navigation" element={<DriverNavigation />} />
            <Route path="requests" element={<DriverRequests />} />
            <Route path="profile" element={<DriverProfile />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <DashboardLayout role="admin" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers fixedRole="All" title="All Users Directory" />} />
            <Route path="seniors" element={<AdminUsers fixedRole="senior" title="Senior Citizen Management" />} />
            <Route path="families" element={<AdminUsers fixedRole="family" title="Family Account Management" />} />
            <Route path="verifications" element={<AdminCaretakerVerification />} />
            <Route path="drivers" element={<AdminUsers fixedRole="driver" title="Driver Management" />} />
            <Route path="activities" element={<AdminActivities />} />
            <Route path="groups" element={<AdminGroups />} />
            <Route path="bookings" element={<AdminBookingsPayments defaultTab="bookings" />} />
            <Route path="payments" element={<AdminBookingsPayments defaultTab="payments" />} />
            <Route path="transport" element={<AdminTransport />} />
            <Route path="sos" element={<AdminSOS />} />
            <Route path="notifications" element={<SeniorNotifications role="admin" />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
