import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  ClipboardCheck,
  ShieldAlert,
  Pill,
  ShieldCheck,
  ArrowRight,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function CaretakerOverview() {
  const { currentUser, currentProfile, caretakers, groups, trips, medications, sosAlerts } = useApp();

  const caretaker =
    currentProfile ||
    caretakers.find((c) => c.userId === currentUser?.id || c._id === currentUser?.id || c.id === currentUser?.id) || {
      name: currentUser?.name,
      staffId: 'EC-STF-PENDING',
      verificationStatus: currentUser?.verificationStatus || 'Pending',
      experienceYears: 0,
      qualifications: 'Elder Care Professional',
      badges: [],
      rating: 0,
    };

  const isPending = caretaker.verificationStatus === 'Pending' || caretaker.verificationStatus === 'Under Review';

  const myGroups = groups.filter(
    (g) =>
      g.caretakerId === caretaker?.id ||
      g.caretakerId === caretaker?._id ||
      g.assignedCaretakerId === currentUser?.id ||
      g.assignedCaretakerId === caretaker?._id
  );

  const myTrips = trips.filter(
    (t) =>
      t.caretakerId === caretaker?.id ||
      t.caretakerId === caretaker?._id ||
      t.caretakerId === currentUser?.id
  );

  const totalAssignedSeniors = myGroups.reduce((sum, g) => sum + (g.members?.length || 0), 0);
  const activeAlerts = sosAlerts.filter((a) => a.status !== 'Resolved');
  const missedOrDueMeds = medications.filter(
    (m) =>
      (m.status === 'Missed' || m.status === 'Due') &&
      myGroups.some((g) => g.members?.some((mem) => mem.seniorId === m.seniorId))
  );

  return (
    <div className="space-y-6">
      {/* Verification Notice Banner if Pending */}
      {isPending && (
        <div className="rounded-2xl bg-[#FFF9EC] border-2 border-accent/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent-dark shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-ink">Caretaker Account Pending Verification</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Your caregiver credentials and certifications have been submitted and are currently Under Review by the NGO Administrator. Outing groups and senior supervisory assignments will appear once approved.
              </p>
            </div>
          </div>
          <Link to="/caretaker/profile" className="ec-btn-secondary text-xs py-2 px-3.5 shrink-0 self-start sm:self-auto">
            View Submitted Documents
          </Link>
        </div>
      )}

      {/* Header Banner */}
      <div className="ec-card p-6 sm:p-8 bg-gradient-to-r from-[#EFF6F4] to-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary text-white">
              Staff ID: {caretaker?.staffId || 'EC-STF-NEW'}
            </span>
            <StatusBadge status={caretaker?.verificationStatus || 'Pending'} />
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-ink mt-1">
            Welcome, {currentUser?.name || caretaker?.name}!
          </h2>
          <p className="text-sm text-ink-muted">
            Manage your assigned senior groups, multi-stop pickups, check-ins, and safety alerts.
          </p>
        </div>
        <Link to="/caretaker/trips" className="ec-btn-primary text-sm">
          Open Check-In & Trips <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ec-card p-5">
          <Users className="w-6 h-6 text-primary mb-2" />
          <p className="text-2xl font-bold text-ink">{myGroups.length}</p>
          <p className="text-xs text-ink-muted">Assigned Groups</p>
        </div>
        <div className="ec-card p-5">
          <ShieldCheck className="w-6 h-6 text-primary mb-2" />
          <p className="text-2xl font-bold text-ink">{totalAssignedSeniors}</p>
          <p className="text-xs text-ink-muted">Assigned Seniors</p>
        </div>
        <div className="ec-card p-5">
          <Pill className="w-6 h-6 text-accent-dark mb-2" />
          <p className="text-2xl font-bold text-ink">{missedOrDueMeds.length}</p>
          <p className="text-xs text-ink-muted">Pending / Missed Med Alerts</p>
        </div>
        <div className="ec-card p-5">
          <ShieldAlert className="w-6 h-6 text-danger mb-2" />
          <p className="text-2xl font-bold text-danger">{activeAlerts.length}</p>
          <p className="text-xs text-ink-muted">Active SOS Alerts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Schedule & Upcoming Trips */}
        <div className="lg:col-span-7 ec-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-lg text-ink flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" /> Today’s Schedule & Trips
            </h3>
            <Link to="/caretaker/trips" className="text-xs font-bold text-primary hover:underline">
              Manage Check-Ins →
            </Link>
          </div>

          {myTrips.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] space-y-2">
              <p className="font-bold text-sm text-ink">No Outing Trips Scheduled Yet</p>
              <p className="text-xs text-ink-muted max-w-sm mx-auto">
                {isPending
                  ? 'Your profile is awaiting admin verification. Trips will be assigned once approved.'
                  : 'You do not have any trips assigned for today. Upcoming outings will appear here automatically.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myTrips.map((tr) => (
                <div key={tr.id} className="rounded-xl border border-[#E3EBE6] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-ink">{tr.activityTitle}</p>
                    <StatusBadge status={tr.tripStatus} />
                  </div>
                  <p className="text-xs text-ink-muted flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-primary" /> {tr.date} • Pickup starts {tr.pickupWindow} • {tr.stops?.length || 0} stops
                  </p>
                  <p className="text-xs text-ink-muted">
                    Driver: <strong>{tr.driverName}</strong> ({tr.vehicle})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Tasks & Alerts */}
        <div className="lg:col-span-5 ec-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-lg text-ink flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-primary" /> Care Tasks
            </h3>
            <Link to="/caretaker/medications" className="text-xs font-bold text-primary hover:underline">
              View All →
            </Link>
          </div>

          {missedOrDueMeds.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] space-y-2">
              <p className="font-bold text-sm text-ink">All Care Tasks Up to Date</p>
              <p className="text-xs text-ink-muted">
                No pending or missed medication alerts for your assigned seniors right now.
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              {missedOrDueMeds.map((med) => (
                <div key={med.id} className="rounded-xl bg-[#FDF6E7] border border-accent/40 p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-ink">{med.seniorName}</p>
                    <p className="text-xs text-ink-muted">{med.medicineName} due at {med.time}</p>
                  </div>
                  <StatusBadge status={med.status} />
                </div>
              ))}
              <Link to="/caretaker/medications" className="ec-btn-secondary w-full text-xs py-2.5">
                Review Medication Reminders →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
