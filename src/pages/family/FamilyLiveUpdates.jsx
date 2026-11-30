import React from 'react';
import { Navigation, CheckCircle2, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function FamilyLiveUpdates() {
  const { trips, currentUser, currentProfile, seniors } = useApp();
  const linkedIds = currentProfile?.linkedSeniorIds || currentUser?.linkedSeniorIds || [];
  const linkedSeniors = seniors.filter(
    (s) =>
      linkedIds.includes(s.id) ||
      linkedIds.includes(s._id) ||
      s.familyUserId === currentUser?.id ||
      s.familyUserId === currentUser?._id
  );

  const relevantTrips = trips.filter((trip) =>
    trip.stops?.some((st) => linkedSeniors.some((s) => s.id === st.seniorId || s._id === st.seniorId))
  );

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Live Trip & Check-In Updates</h2>
        <p className="text-sm text-ink-muted">
          Track pickup status, venue arrival, and safe drop-off confirmation updated by the assigned caretaker and driver.
        </p>
      </div>

      {relevantTrips.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-3">
          <Navigation className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-bold text-lg text-ink">No Active Trips in Transit</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            None of your linked seniors currently have trips scheduled or in transit. Live vehicle tracking, driver milestones, and safety check-ins will be displayed here in real time during outings.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {relevantTrips.map((trip) => {
            const relevantStops = trip.stops.filter((st) =>
              linkedSeniors.some((s) => s.id === st.seniorId || s._id === st.seniorId)
            );

            return (
              <div key={trip.id} className="ec-card p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E8EFEA]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-ink-muted">{trip.groupName}</span>
                      <StatusBadge status={trip.tripStatus} />
                    </div>
                    <h3 className="font-bold text-xl text-ink">{trip.activityTitle}</h3>
                    <p className="text-xs text-ink-muted mt-1 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-primary" /> Destination: {trip.destination} • {trip.date}
                    </p>
                  </div>
                  <div className="text-sm text-right">
                    <p className="font-bold text-ink flex items-center justify-end gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-primary" /> Caretaker: {trip.caretakerName}
                    </p>
                    <p className="text-xs text-ink-muted">
                      Driver: {trip.driverName} • {trip.vehicle}
                    </p>
                  </div>
                </div>

                {relevantStops.map((stop) => (
                  <div key={stop.seniorId} className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-base text-ink">{stop.seniorName}</h4>
                        <p className="text-xs text-ink-muted">Pickup #{stop.order}: {stop.address}</p>
                      </div>
                      <StatusBadge status={stop.checkInStatus} />
                    </div>

                    {/* 4-Step Timeline */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                      {[
                        { label: 'Scheduled Pickup', time: stop.eta, done: true },
                        { label: 'Picked Up', time: stop.pickedUpAt || 'Pending', done: Boolean(stop.pickedUpAt) },
                        { label: 'Arrived at Venue', time: stop.arrivedVenueAt || 'Pending', done: Boolean(stop.arrivedVenueAt) },
                        { label: 'Dropped Off Safely', time: stop.droppedOffAt || 'Pending', done: Boolean(stop.droppedOffAt) },
                      ].map((stage) => (
                        <div
                          key={stage.label}
                          className={`p-3 rounded-xl border ${
                            stage.done ? 'bg-white border-primary/40' : 'bg-white/60 border-[#E3EBE6]'
                          }`}
                        >
                          <p className={`font-bold flex items-center gap-1.5 ${stage.done ? 'text-primary' : 'text-ink-muted'}`}>
                            {stage.done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                            {stage.label}
                          </p>
                          <p className="text-ink-muted mt-1">{stage.time}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
