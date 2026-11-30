import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  ShieldCheck,
  Navigation,
  Pill,
  Bell,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';
import { formatCurrency } from '../../utils/formatters';

export function FamilyOverview() {
  const { currentUser, currentProfile, seniors, bookings, caretakers, trips, notifications, medications } = useApp();
  const [selectedSeniorId, setSelectedSeniorId] = React.useState('all');

  const linkedIds = currentProfile?.linkedSeniorIds || currentUser?.linkedSeniorIds || [];
  const allLinkedSeniors = seniors.filter(
    (s) =>
      linkedIds.includes(s.id) ||
      linkedIds.includes(s._id) ||
      s.familyUserId === currentUser?.id ||
      s.familyUserId === currentUser?._id
  );
  const displayedSeniors =
    selectedSeniorId === 'all'
      ? allLinkedSeniors
      : allLinkedSeniors.filter((s) => s.id === selectedSeniorId || s._id === selectedSeniorId);

  const linkedSeniorIdList = allLinkedSeniors.map((s) => s.id || s._id);

  const familyBookings = bookings.filter((b) => {
    if (selectedSeniorId === 'all') {
      return linkedSeniorIdList.includes(b.seniorId) || b.userId === currentUser?.id;
    }
    return b.seniorId === selectedSeniorId;
  });

  const activeTrip =
    trips.find(
      (t) =>
        t.tripStatus !== 'Trip completed' &&
        t.stops?.some((st) => linkedSeniorIdList.includes(st.seniorId))
    ) || null;

  const caretaker = activeTrip?.caretakerId
    ? caretakers.find((c) => c.id === activeTrip.caretakerId || c._id === activeTrip.caretakerId) || null
    : familyBookings[0]?.caretakerId
    ? caretakers.find((c) => c.id === familyBookings[0].caretakerId || c._id === familyBookings[0].caretakerId) || null
    : null;

  const familyNotifs = notifications.filter((n) => !n.targetRoles || n.targetRoles.includes('family')).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="ec-card p-6 sm:p-8 bg-gradient-to-r from-[#EFF6F4] to-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white border border-primary/20 text-primary">
            Family Guardian Portal ({currentUser?.relationship || 'Family'})
          </span>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-ink mt-2">
            Hello, {currentUser?.name}
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Monitor linked seniors, coordinate outings with consent, and track live pickup & drop updates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/family/activities" className="ec-btn-primary text-sm">
            Book Outing for Senior →
          </Link>
          <Link to="/family/live-updates" className="ec-btn-secondary text-sm">
            Live Trip Status
          </Link>
        </div>
      </div>

      {/* Senior Switcher */}
      {allLinkedSeniors.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-ink-muted mr-1">Switch Senior View:</span>
          <button
            type="button"
            onClick={() => setSelectedSeniorId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              selectedSeniorId === 'all'
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-ink border-[#DCE6E0] hover:border-primary/40'
            }`}
          >
            All Seniors ({allLinkedSeniors.length})
          </button>
          {allLinkedSeniors.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSeniorId(s.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                selectedSeniorId === s.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-ink border-[#DCE6E0] hover:border-primary/40'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {/* Linked Seniors */}
      {allLinkedSeniors.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-3">
          <Users className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-heading font-bold text-xl text-ink">No Senior Profiles Linked Yet</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You haven't linked any senior family members to your guardian account. Link your parent or senior relative to help manage outings, monitor pickup safety, and coordinate medication reminders with recorded consent.
          </p>
          <div className="pt-2">
            <Link to="/family/senior-profile" className="ec-btn-primary inline-flex text-sm">
              Link Senior Profile
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayedSeniors.map((senior) => {
            const seniorMeds = medications.filter((m) => m.seniorId === senior.id);
            const takenCount = seniorMeds.filter((m) => m.status === 'Taken').length;
            const initials = (senior.name || 'S')
              .split(' ')
              .filter(Boolean)
              .map((x) => x[0])
              .join('')
              .slice(0, 2) || 'S';

            return (
              <div key={senior.id} className="ec-card p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-primary text-white font-bold flex items-center justify-center">
                      {initials}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-ink">{senior.name}</h3>
                      <p className="text-xs text-ink-muted">
                        {senior.age} yrs • {senior.neighborhood} • {senior.mobilityLevel}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={senior.verificationStatus} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-[#F7F9F6] p-3.5 rounded-xl">
                  <div>
                    <p className="text-ink-muted">Consent Status</p>
                    <p className="font-bold text-primary">
                      {senior.consent?.familyConsentRecorded ? 'Consent Recorded' : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted">Medications Today</p>
                    <p className="font-bold text-ink">
                      {senior.consent?.shareMedStatusWithFamily
                        ? `${takenCount}/${seniorMeds.length} Taken`
                        : 'Private (No Consent)'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center text-sm pt-1">
                  <Link to="/family/senior-profile" className="font-semibold text-primary hover:underline">
                    Manage Profile & Consent →
                  </Link>
                  <Link to="/family/medications" className="font-semibold text-ink-muted hover:text-ink flex items-center gap-1">
                    <Pill className="w-4 h-4" /> Meds
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Outings, Caretaker & Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ec-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-lg text-ink flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-primary" /> Upcoming Bookings & Outings
            </h3>
            <Link to="/family/bookings" className="text-xs font-bold text-primary hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {familyBookings.length === 0 ? (
              <p className="text-xs text-ink-muted p-4 text-center rounded-xl bg-[#F7F9F6]">
                No outings or activity bookings scheduled yet for your linked seniors.
              </p>
            ) : (
              familyBookings.slice(0, 3).map((bk) => (
                <div key={bk.id} className="rounded-xl border border-[#E3EBE6] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-ink">{bk.activityTitle}</p>
                    <p className="text-xs text-ink-muted">
                      Senior: <strong>{bk.seniorName}</strong> • {bk.date} ({bk.time})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary text-sm">{formatCurrency(bk.amount)}</span>
                    <StatusBadge status={bk.bookingStatus} />
                  </div>
                </div>
              ))
            )}
          </div>

          {activeTrip && (
            <div className="rounded-2xl bg-[#EFF6F4] border border-primary/20 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Navigation className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-bold text-sm text-ink">Live Trip: {activeTrip.activityTitle}</p>
                  <p className="text-xs text-ink-muted">Status: {activeTrip.tripStatus} • Driver: {activeTrip.driverName}</p>
                </div>
              </div>
              <Link to="/family/live-updates" className="ec-btn-primary text-xs py-2 px-3.5">
                Track Live <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Caretaker Summary */}
          <div className="ec-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-ink flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" /> Assigned Caretaker
              </h3>
              <StatusBadge status={caretaker ? "Verified" : "Pending"} />
            </div>
            {caretaker ? (
              <>
                <div>
                  <p className="font-bold text-ink">{caretaker.name}</p>
                  <p className="text-xs text-ink-muted">{caretaker.qualifications} • {caretaker.phone}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {caretaker.badges?.map((b) => (
                    <span key={b} className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-50 text-primary">
                      {b}
                    </span>
                  ))}
                </div>
                <Link to="/family/messages" className="ec-btn-secondary w-full text-xs py-2">
                  <MessageSquare className="w-4 h-4" /> Chat with Caretaker
                </Link>
              </>
            ) : (
              <p className="text-xs text-ink-muted">
                A verified NGO caretaker will be assigned when an outing booking is confirmed for your linked senior.
              </p>
            )}
          </div>

          {/* Recent Notifications */}
          <div className="ec-card p-5 space-y-3">
            <h3 className="font-bold text-base text-ink flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" /> Recent Alerts
            </h3>
            <div className="space-y-2.5">
              {familyNotifs.map((n) => (
                <div key={n.id} className="text-xs border-b border-[#F0F4F2] pb-2 last:border-none">
                  <p className="font-bold text-ink">{n.title}</p>
                  <p className="text-ink-muted">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
