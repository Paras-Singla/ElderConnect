import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  CalendarCheck,
  Pill,
  Users,
  Compass,
  CheckCircle2,
  MapPin,
  Clock,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';
import { SOSModal } from '../../components/common/SOSModal';
import { formatCurrency } from '../../utils/formatters';

export function SeniorOverview() {
  const {
    currentUser,
    currentProfile,
    seniors,
    bookings,
    groups,
    medications,
    caretakers,
    markMedicationTaken,
  } = useApp();
  const [sosOpen, setSosOpen] = useState(false);

  const senior =
    currentProfile ||
    seniors.find(
      (s) =>
        s.id === currentUser?.linkedSeniorId ||
        s.userId === currentUser?.id ||
        s._id === currentUser?.id ||
        s.id === currentUser?.id
    ) || {
      id: currentUser?.id,
      name: currentUser?.name || 'Senior Citizen',
      maskedIdRef: 'SC-NEW',
      neighborhood: 'Registered Residence',
    };
  const myBookings = bookings.filter(
    (b) =>
      b.seniorId === senior?.id ||
      b.seniorId === senior?._id ||
      b.userId === currentUser?.id
  );
  const upcomingBooking =
    myBookings.find((b) => b.bookingStatus === 'Confirmed') ||
    (myBookings.length > 0 ? myBookings[0] : null);
  const myGroups = groups.filter((g) =>
    g.members.some(
      (m) =>
        m.seniorId === senior?.id ||
        m.seniorId === senior?._id ||
        m.seniorId === currentUser?.id
    )
  );
  const activeGroup = myGroups[0] || null;
  const myMeds = medications.filter(
    (m) =>
      m.seniorId === senior?.id ||
      m.seniorId === senior?._id ||
      m.seniorId === currentUser?.id
  );
  const nextMed =
    myMeds.find((m) => m.status === 'Due' || m.status === 'Upcoming') ||
    (myMeds.length > 0 ? myMeds[0] : null);
  const caretaker = upcomingBooking?.caretakerId
    ? caretakers.find((c) => c.id === upcomingBooking.caretakerId || c._id === upcomingBooking.caretakerId) || null
    : null;

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Prominent SOS */}
      <div className="ec-card p-6 sm:p-8 bg-gradient-to-r from-[#EFF6F4] to-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-primary/20 text-primary text-sm font-bold">
            <ShieldCheck className="w-4 h-4" /> Verified Senior Profile ({senior?.maskedIdRef})
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-ink">
            Namaste, {senior?.name || currentUser?.name}!
          </h2>
          <p className="text-base text-ink-muted max-w-2xl">
            Here is everything for your day in one simple view. Tap any large button below to explore outings, check medicines, or chat with your group.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSosOpen(true)}
          className="ec-btn-danger px-8 py-5 text-lg shadow-lg shrink-0"
        >
          <ShieldAlert className="w-7 h-7" />
          <span>Emergency SOS</span>
        </button>
      </div>

      {/* Quick Actions (Large Senior-Friendly Tiles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/senior/activities"
          className="ec-card p-6 hover:border-primary transition-all flex items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <p className="font-bold text-lg text-ink group-hover:text-primary">Explore Activities</p>
            <p className="text-sm text-ink-muted">Find nearby outings</p>
          </div>
        </Link>

        <Link
          to="/senior/groups"
          className="ec-card p-6 hover:border-primary transition-all flex items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-secondary text-white flex items-center justify-center shrink-0">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <p className="font-bold text-lg text-ink group-hover:text-primary">My Groups</p>
            <p className="text-sm text-ink-muted">{myGroups.length} group(s) active</p>
          </div>
        </Link>

        <Link
          to="/senior/medications"
          className="ec-card p-6 hover:border-primary transition-all flex items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-accent text-ink flex items-center justify-center shrink-0">
            <Pill className="w-7 h-7" />
          </div>
          <div>
            <p className="font-bold text-lg text-ink group-hover:text-primary">Medications</p>
            <p className="text-sm text-ink-muted">Reminders & log</p>
          </div>
        </Link>

        <Link
          to="/senior/messages"
          className="ec-card p-6 hover:border-primary transition-all flex items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
            <MessageSquare className="w-7 h-7" />
          </div>
          <div>
            <p className="font-bold text-lg text-ink group-hover:text-primary">Group Chat</p>
            <p className="text-sm text-ink-muted">Talk with caretaker</p>
          </div>
        </Link>
      </div>

      {/* Main Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Activity & Booking Status */}
        <div className="lg:col-span-7 ec-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading font-bold text-xl text-ink flex items-center gap-2">
              <CalendarCheck className="w-6 h-6 text-primary" /> Your Upcoming Outing
            </h3>
            {upcomingBooking && <StatusBadge status={upcomingBooking.bookingStatus} />}
          </div>

          {upcomingBooking ? (
            <div className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-5 space-y-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h4 className="font-bold text-xl text-ink">{upcomingBooking.activityTitle}</h4>
                  <p className="text-base text-ink-muted mt-1 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" /> {upcomingBooking.date} at {upcomingBooking.time}
                  </p>
                  <p className="text-base text-ink-muted mt-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" /> {upcomingBooking.venue}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-ink-muted">Advance Paid</p>
                  <p className="font-bold text-2xl text-primary">{formatCurrency(upcomingBooking.amount)}</p>
                  <StatusBadge status={upcomingBooking.paymentStatus} />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E3EBE6] flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm">
                  <p className="text-ink-muted">Assigned Caretaker:</p>
                  <p className="font-bold text-ink">
                    {caretaker ? `${caretaker.name} • ${caretaker.phone}` : 'Assigned Certified NGO Caretaker'}
                  </p>
                </div>
                <Link to="/senior/bookings" className="ec-btn-secondary text-base py-2.5">
                  View Booking & Receipt <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-[#F7F9F6] text-center space-y-3">
              <p className="text-base text-ink-muted">You have no upcoming outings booked yet.</p>
              <Link to="/senior/activities" className="ec-btn-primary">
                Browse Nearby Activities
              </Link>
            </div>
          )}

          {/* Group Information Card */}
          {activeGroup && (
            <div className="rounded-2xl border border-[#E3EBE6] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-lg text-ink">{activeGroup.name}</span>
                  <StatusBadge status={activeGroup.status} />
                </div>
                <p className="text-sm text-ink-muted">
                  {activeGroup.type} Group • {activeGroup.members.length}/{activeGroup.preferredSize} members •{' '}
                  {activeGroup.matchingCriteria.distanceRange}
                </p>
              </div>
              <Link to="/senior/groups" className="ec-btn-secondary py-2.5 text-sm">
                View Group Members
              </Link>
            </div>
          )}
        </div>

        {/* Next Medication Reminder */}
        <div className="lg:col-span-5 ec-card p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-xl text-ink flex items-center gap-2">
                <Pill className="w-6 h-6 text-primary" /> Next Medication
              </h3>
              {nextMed && <StatusBadge status={nextMed.status} />}
            </div>

            {nextMed ? (
              <div className="rounded-2xl bg-[#FDF6E7] border border-accent/40 p-5 space-y-3">
                <p className="font-bold text-2xl text-ink">{nextMed.medicineName}</p>
                <p className="text-base text-ink-muted">
                  <strong>Dosage:</strong> {nextMed.dosage}
                </p>
                <p className="text-base text-ink-muted">
                  <strong>Due Time:</strong> {nextMed.time} ({nextMed.frequency})
                </p>
                {nextMed.duringActivity && (
                  <p className="text-sm font-semibold text-primary">
                    Due during: {nextMed.duringActivity}
                  </p>
                )}

                {nextMed.status !== 'Taken' ? (
                  <button
                    type="button"
                    onClick={() => markMedicationTaken(nextMed.id)}
                    className="ec-btn-primary w-full mt-2 text-lg py-4"
                  >
                    <CheckCircle2 className="w-6 h-6" /> Mark as Taken
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-white text-primary font-bold text-center">
                    ✓ Taken at {nextMed.takenAt}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-ink-muted">All scheduled medications are up to date.</p>
            )}
          </div>

          <Link to="/senior/medications" className="ec-btn-secondary w-full justify-center">
            See All Medication Reminders →
          </Link>
        </div>
      </div>

      <SOSModal open={sosOpen} onClose={() => setSosOpen(false)} senior={senior} />
    </div>
  );
}
