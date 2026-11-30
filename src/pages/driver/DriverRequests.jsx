import React from 'react';
import { Car, CheckCircle2, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function DriverRequests() {
  const { currentUser, currentProfile, drivers, trips, respondToTrip } = useApp();
  const driver =
    currentProfile ||
    drivers.find((d) => d.userId === currentUser?.id || d._id === currentUser?.id || d.id === currentUser?.id);
  const myTrips = trips.filter(
    (t) =>
      t.driverId === driver?.id ||
      t.driverId === driver?._id ||
      t.driverId === currentUser?.id
  );

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Trip Requests & Schedule</h2>
        <p className="text-sm text-ink-muted">
          Accept or decline incoming group transport assignments. Declined trips automatically reassign to another verified driver.
        </p>
      </div>

      {myTrips.length === 0 ? (
        <div className="ec-card p-12 text-center space-y-3">
          <Car className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-bold text-lg text-ink">No Trip Requests Scheduled</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You currently have no assigned or pending outing transport trips. When the NGO team assigns a group trip to your vehicle, it will appear here for review and acceptance.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {myTrips.map((tr) => (
          <div key={tr.id} className="ec-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 text-primary" />
                <span className="font-bold text-sm text-ink">{tr.groupName}</span>
                <StatusBadge status={tr.driverAcceptance} />
                <StatusBadge status={tr.tripStatus} />
              </div>
              <h3 className="font-bold text-lg text-ink">{tr.activityTitle}</h3>
              <p className="text-xs text-ink-muted">
                {tr.date} • Pickup Window: {tr.pickupWindow} • {tr.stops.length} passengers • Caretaker: {tr.caretakerName}
              </p>
              <p className="text-xs text-ink-muted">Destination: {tr.destination}</p>
            </div>

            {tr.driverAcceptance === 'Pending' && (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => respondToTrip(tr.id, false)}
                  className="ec-btn-secondary text-sm py-2"
                >
                  <XCircle className="w-4 h-4" /> Decline
                </button>
                <button
                  type="button"
                  onClick={() => respondToTrip(tr.id, true)}
                  className="ec-btn-primary text-sm py-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Accept Trip
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
);
}
