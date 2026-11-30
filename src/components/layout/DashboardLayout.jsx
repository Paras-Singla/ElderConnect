import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  Menu,
  X,
  LogOut,
  HeartHandshake,
  ShieldAlert,
  LayoutDashboard,
  Compass,
  Users,
  CalendarCheck,
  UserCircle,
  Pill,
  MessageSquare,
  Settings,
  ClipboardCheck,
  Car,
  UserCheck,
  CreditCard,
  BarChart3,
  ShieldCheck,
  Activity,
  Navigation,
  Home,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AccessibilityControls, Breadcrumbs } from '../common/UI';
import { SOSModal } from '../common/SOSModal';
import { MustChangePasswordModal } from '../modals/MustChangePasswordModal';

const ROLE_SIDEBARS = {
  senior: [
    { to: '/senior', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/senior/activities', label: 'Explore Activities', icon: Compass },
    { to: '/senior/groups', label: 'My Groups', icon: Users },
    { to: '/senior/bookings', label: 'My Bookings', icon: CalendarCheck },
    { to: '/senior/profile', label: 'My Profile', icon: UserCircle },
    { to: '/senior/medications', label: 'Medication Reminders', icon: Pill },
    { to: '/senior/messages', label: 'Messages', icon: MessageSquare },
    { to: '/senior/notifications', label: 'Notifications', icon: Bell },
    { to: '/senior/sos', label: 'Emergency SOS', icon: ShieldAlert, danger: true },
    { to: '/senior/settings', label: 'Settings', icon: Settings },
  ],
  family: [
    { to: '/family', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/family/senior-profile', label: 'Manage Senior Profile', icon: UserCircle },
    { to: '/family/activities', label: 'Activity & Groups', icon: Compass },
    { to: '/family/bookings', label: 'Booking & Payments', icon: CalendarCheck },
    { to: '/family/live-updates', label: 'Live Trip Updates', icon: Navigation },
    { to: '/family/caretaker', label: 'Caretaker Info', icon: ShieldCheck },
    { to: '/family/medications', label: 'Medication Status', icon: Pill },
    { to: '/family/messages', label: 'Communication', icon: MessageSquare },
  ],
  caretaker: [
    { to: '/caretaker', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/caretaker/groups', label: 'Assigned Groups', icon: Users },
    { to: '/caretaker/trips', label: 'Trip & Check-In', icon: ClipboardCheck },
    { to: '/caretaker/medications', label: 'Medication Alerts', icon: Pill },
    { to: '/caretaker/messages', label: 'Group & Family Chat', icon: MessageSquare },
    { to: '/caretaker/sos', label: 'Emergency SOS', icon: ShieldAlert, danger: true },
    { to: '/caretaker/profile', label: 'Caretaker Profile', icon: UserCheck },
  ],
  driver: [
    { to: '/driver', label: 'Today’s Trips', icon: LayoutDashboard, end: true },
    { to: '/driver/navigation', label: 'Route & Navigation', icon: Navigation },
    { to: '/driver/requests', label: 'Trip Requests', icon: Car },
    { to: '/driver/profile', label: 'Driver Profile', icon: UserCircle },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/seniors', label: 'Senior Citizen Mgmt', icon: UserCircle },
    { to: '/admin/families', label: 'Family Management', icon: Home },
    { to: '/admin/verifications', label: 'Caretaker Verification', icon: UserCheck },
    { to: '/admin/drivers', label: 'Driver Management', icon: Car },
    { to: '/admin/activities', label: 'Activity Management', icon: Compass },
    { to: '/admin/groups', label: 'Group Management', icon: Activity },
    { to: '/admin/bookings', label: 'Booking Management', icon: CalendarCheck },
    { to: '/admin/payments', label: 'Payment Management', icon: CreditCard },
    { to: '/admin/transport', label: 'Transport Management', icon: Navigation },
    { to: '/admin/sos', label: 'SOS & Emergency', icon: ShieldAlert, danger: true },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
};

export function DashboardLayout({ role }) {
  const {
    currentUser,
    currentProfile,
    logout,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    seniors,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = ROLE_SIDEBARS[role] || ROLE_SIDEBARS.senior;
  const roleNotifications = notifications.filter(
    (n) => !n.targetRoles || n.targetRoles.includes(role)
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const currentNav = navItems.find((n) =>
    n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)
  );

  const activeSenior =
    currentProfile ||
    seniors.find(
      (s) =>
        s.id === currentUser?.linkedSeniorId ||
        s.userId === currentUser?.id ||
        s._id === currentUser?.id ||
        s.id === currentUser?.id
    ) || {
      id: currentUser?.id || 'SENIOR-ALERT',
      name: currentUser?.name || 'Senior Citizen',
      maskedIdRef: 'SC-NEW',
      emergencyContactName: 'Family Caregiver',
      emergencyContactPhone: '+91 98140 00000',
      doctorName: 'Primary Care Doctor',
      doctorPhone: '+91 98140 11111',
    };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`min-h-screen flex bg-background text-ink ${role === 'senior' ? 'senior-shell' : ''}`}>
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-white border-r border-[#E3EBE6] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="px-5 py-5 border-b border-[#E8EFEA] flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <p className="font-heading font-bold text-lg text-primary leading-none">
                ElderConnect
              </p>
              <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-dark">
                {role} Portal
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[#F1F5F3]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Persistent Big SOS Button on Senior Sidebar */}
        {role === 'senior' && (
          <div className="px-4 pt-4">
            <button
              type="button"
              onClick={() => setSosModalOpen(true)}
              className="w-full ec-btn-danger py-3.5 text-base shadow-md"
            >
              <ShieldAlert className="w-5 h-5" /> EMERGENCY SOS
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 rounded-xl font-semibold transition-all ${
                    role === 'senior' ? 'py-3.5 text-base' : 'py-2.5 text-sm'
                  } ${
                    isActive
                      ? item.danger
                        ? 'bg-danger text-white shadow-xs'
                        : 'bg-primary text-white shadow-xs'
                      : item.danger
                      ? 'text-danger hover:bg-danger-light'
                      : 'text-ink-muted hover:bg-primary-50 hover:text-primary'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 rounded-xl font-semibold text-ink-muted hover:bg-danger-light hover:text-danger transition-colors mt-2 ${
              role === 'senior' ? 'py-3.5 text-base' : 'py-2.5 text-sm'
            }`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Logout</span>
          </button>
        </nav>

        {/* User Footer Card */}
        <div className="p-4 border-t border-[#E8EFEA] bg-[#FAFDFB]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 text-primary font-bold flex items-center justify-center shrink-0">
              {currentUser?.avatarInitials || 'EC'}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-ink truncate">{currentUser?.name}</p>
              <p className="text-xs text-ink-muted capitalize truncate">
                {currentUser?.role} • {currentUser?.verificationStatus}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E3EBE6] px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 rounded-xl border border-[#CBD8D1] text-ink"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <Breadcrumbs
                items={[
                  { label: `${role.charAt(0).toUpperCase() + role.slice(1)} Portal` },
                  { label: currentNav?.label || 'Overview' },
                ]}
              />
              <h1 className="font-heading font-bold text-lg sm:text-xl text-ink truncate">
                {currentNav?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {role === 'senior' && (
              <button
                type="button"
                onClick={() => setSosModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-danger px-3.5 py-2 text-sm font-bold text-white shadow-xs hover:bg-danger-dark"
              >
                <ShieldAlert className="w-4 h-4" /> SOS
              </button>
            )}

            <AccessibilityControls compact />

            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2.5 rounded-xl border border-[#CBD8D1] bg-white hover:bg-primary-50 text-ink transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-danger text-white text-[11px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#E3EBE6] shadow-elevated z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E8EFEA] flex items-center justify-between bg-[#FAFDFB]">
                    <span className="font-bold text-sm text-ink">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#F0F4F2]">
                    {roleNotifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-ink-muted">No notifications yet.</p>
                    ) : (
                      roleNotifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F7F9F6] transition-colors ${
                            !n.read ? 'bg-primary-50/50' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-xs text-ink">{n.title}</p>
                            <span className="text-[11px] text-ink-light">{n.time}</span>
                          </div>
                          <p className="text-xs text-ink-muted mt-1 leading-snug">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Senior SOS Modal */}
      <SOSModal
        open={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
        senior={activeSenior}
      />

      {/* Mandatory Password Change Modal for First-Time Logins */}
      <MustChangePasswordModal />
    </div>
  );
}
