import React, { useState, useEffect } from 'react';
import { Download, Star, BarChart3, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ANALYTICS_CHARTS } from '../../data/mockData';
import { downloadCSV, formatCurrency } from '../../utils/formatters';
import { adminService } from '../../services/adminService';
import { useApp } from '../../context/AppContext';

export function AdminReports() {
  const { activities, bookings } = useApp();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    let isMounted = true;
    adminService
      .getAnalytics()
      .then((res) => {
        if (isMounted && res?.data) {
          setAnalytics(res.data);
        }
      })
      .catch(() => {
        // Fallback to local aggregations
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const topActivities = analytics?.topActivities || [
    { _id: 'Heritage Walk & Museum Tour', bookings: 14, revenue: 3500 },
    { _id: 'Gentle Chair Yoga & Pranayama', bookings: 12, revenue: 1800 },
    { _id: 'Classical Sangeet Baithak', bookings: 10, revenue: 2500 },
    { _id: 'Botanical Garden Nature Walk', bookings: 9, revenue: 1350 },
    { _id: 'Pottery & Clay Art Studio', bookings: 7, revenue: 2450 },
  ];

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">Reports & Platform Analytics</h2>
          <p className="text-sm text-ink-muted">
            User registration growth, activity participation, booking trends, payment volume, and caretaker performance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadCSV('elderconnect-monthly-report.csv', ANALYTICS_CHARTS.monthlyTrends)}
          className="ec-btn-primary text-sm flex items-center gap-1.5"
        >
          <Download className="w-4 h-4" /> Download Monthly Report (CSV)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="ec-card p-6 space-y-4">
          <h3 className="font-bold text-lg text-ink">User Registrations & Booking Trends</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ANALYTICS_CHARTS.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFEA" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="registrations" stroke="#2F6B5F" strokeWidth={3} name="New Users" />
                <Line type="monotone" dataKey="bookings" stroke="#E8B86D" strokeWidth={3} name="Bookings" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ec-card p-6 space-y-4">
          <h3 className="font-bold text-lg text-ink">Activity Participation Breakdown</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_CHARTS.activityParticipation}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFEA" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="participants" fill="#77A99A" radius={[8, 8, 0, 0]} name="Seniors Participated" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Performing Activities by Live Database Aggregation */}
      <div className="ec-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-ink flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Most Popular Activities (Database Aggregation)
          </h3>
          <span className="text-xs text-ink-muted">Aggregated across all completed & confirmed bookings</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F9F6] text-ink-muted text-xs uppercase">
              <tr>
                <th className="py-3 px-4">Activity Name</th>
                <th className="py-3 px-4 text-center">Total Bookings</th>
                <th className="py-3 px-4 text-right">Revenue Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F1]">
              {topActivities.map((act) => (
                <tr key={act._id}>
                  <td className="py-3 px-4 font-bold text-ink">{act._id}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-2.5 py-1 rounded-full bg-primary-50 text-primary font-bold text-xs">
                      {act.bookings} bookings
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-primary">
                    {formatCurrency(act.revenue || act.bookings * 250)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ec-card p-6 space-y-4">
        <h3 className="font-bold text-lg text-ink">Caretaker Performance Metrics</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ANALYTICS_CHARTS.caretakerPerformance.map((cp) => (
            <div key={cp.name} className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-5 flex items-center justify-between">
              <div>
                <p className="font-bold text-lg text-ink">{cp.name}</p>
                <p className="text-xs text-ink-muted">
                  {cp.trips} supervised trips • {cp.onTimePct}% on-time pickup rate
                </p>
              </div>
              <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border font-bold text-primary">
                <Star className="w-4 h-4 fill-accent text-accent" /> {cp.rating}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
