import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Heart,
  Home,
  ShieldCheck,
  Car,
  Compass,
  Activity,
  CalendarCheck,
  CreditCard,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ANALYTICS_CHARTS } from '../../data/mockData';
import { formatCurrency } from '../../utils/formatters';
import { adminService } from '../../services/adminService';

export function AdminOverview() {
  const { currentUser, users, seniors, caretakers, drivers, activities, groups, bookings, payments, sosAlerts } = useApp();
  const [liveStats, setLiveStats] = useState(null);

  useEffect(() => {
    let isMounted = true;
    adminService
      .getDashboardStats()
      .then((res) => {
        if (isMounted && res?.data) {
          setLiveStats(res.data);
        }
      })
      .catch((err) => {
        // Fallback to local context metrics if API unavailable
        console.info('Using local context metrics for admin overview');
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const totalRevenue =
    liveStats?.operations?.totalRevenue ??
    payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);

  const pendingVerifications =
    liveStats?.operations?.pendingVerifications ??
    caretakers.filter((c) => c.verificationStatus === 'Pending' || c.verificationStatus === 'Under Review').length;

  const activeSosCount =
    liveStats?.operations?.activeSOS ??
    sosAlerts.filter((a) => a.status !== 'Resolved').length;

  const kpis = [
    { label: 'Total Registered Users', value: liveStats?.users?.totalUsers || users.length, icon: Users, to: '/admin/users' },
    { label: 'Total Senior Citizens', value: liveStats?.users?.seniors || seniors.length, icon: Heart, to: '/admin/seniors' },
    { label: 'Family Accounts', value: liveStats?.users?.families || users.filter((u) => u.role === 'family').length, icon: Home, to: '/admin/families' },
    { label: 'Active Caretakers', value: liveStats?.users?.caretakers || caretakers.filter((c) => c.verificationStatus === 'Approved').length, icon: ShieldCheck, to: '/admin/verifications' },
    { label: 'Registered Drivers', value: liveStats?.users?.drivers || drivers.length, icon: Car, to: '/admin/drivers' },
    { label: 'Total Activities', value: liveStats?.operations?.activities || activities.length, icon: Compass, to: '/admin/activities' },
    { label: 'Active Groups', value: liveStats?.operations?.groups || groups.filter((g) => g.status !== 'Completed').length, icon: Activity, to: '/admin/groups' },
    { label: 'Total Bookings', value: liveStats?.operations?.bookings || bookings.length, icon: CalendarCheck, to: '/admin/bookings' },
    { label: 'Revenue Overview', value: formatCurrency(totalRevenue), icon: CreditCard, to: '/admin/payments' },
    { label: 'Pending Verifications', value: pendingVerifications, icon: AlertCircle, to: '/admin/verifications', highlight: pendingVerifications > 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Personalized Administrator Greeting Banner */}
      <div className="bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-6 text-white shadow-elevated flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/20 text-white backdrop-blur-sm">
              Admin Session
            </span>
            <span className="text-xs text-white/80">
              Identity Verified
            </span>
          </div>
          <h1 className="text-2xl font-heading font-bold">
            Welcome back, {currentUser?.name || 'Administrator'}
          </h1>
          <p className="text-xs text-white/80 max-w-xl">
            Logged in as <span className="font-semibold text-white">{currentUser?.email || 'admin@elderconnect.in'}</span>. You have full operational privileges across the ElderConnect platform.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/settings"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm transition-all border border-white/20"
          >
            Security & Settings
          </Link>
          <Link
            to="/admin/users"
            className="px-4 py-2.5 rounded-xl bg-white text-primary text-xs font-bold hover:bg-neutral-100 transition-all shadow-sm"
          >
            Manage Users
          </Link>
        </div>
      </div>

      {activeSosCount > 0 && (
        <div className="rounded-2xl bg-danger text-white p-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5 font-bold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{activeSosCount} Active Emergency SOS Alert(s) Requiring Immediate Attention</span>
          </div>
          <Link to="/admin/sos" className="px-4 py-2 rounded-xl bg-white text-danger font-bold text-xs hover:bg-neutral-50 transition-colors">
            Open Emergency SOS Console →
          </Link>
        </div>
      )}

      {/* 10 KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              to={k.to}
              className={`ec-card p-4 hover:border-primary transition-all ${
                k.highlight ? 'border-2 border-accent bg-[#FDF9EE]' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-5 h-5 ${k.highlight ? 'text-accent-dark' : 'text-primary'}`} />
              </div>
              <p className="text-2xl font-bold text-ink">{k.value}</p>
              <p className="text-xs text-ink-muted mt-0.5">{k.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="ec-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-lg text-ink">
              Bookings & Revenue Growth
            </h3>
            <Link to="/admin/reports" className="text-xs font-bold text-primary hover:underline">
              Full Reports →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_CHARTS.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFEA" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2F6B5F"
                  fill="#77A99A"
                  fillOpacity={0.35}
                  name="Revenue (₹)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ec-card p-6 space-y-4">
          <h3 className="font-heading font-bold text-lg text-ink">
            Activity Participation by Category
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_CHARTS.activityParticipation}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFEA" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="participants" fill="#2F6B5F" radius={[8, 8, 0, 0]} name="Participants" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
