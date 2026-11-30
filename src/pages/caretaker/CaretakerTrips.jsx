import React from 'react';
import { Car, MapPin, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function CaretakerTrips() {
  const { currentUser, currentProfile, caretakers, trips, updateTripStatus, updateStopCheckIn } = useApp();

  const caretaker =
    currentProfile ||
    caretakers.find((c) => c.userId === currentUser?.id || c._id === currentUser?.id || c.id === currentUser?.id);

  const myTrips = trips.filter(
    (t) =>
      t.caretakerId === caretaker?.id ||
      t.caretakerId === caretaker?._id ||
      t.caretakerId === currentUser?.id
  );

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Trip Management & Member Check-In / Check-Out</h2>
        <p className="text-sm text-ink-muted">
          Mark each senior at pickup, arrival at venue, and safe drop-off home. Family members and guardians are notified automatically.
        </p>
      </div>

      {myTrips.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mx-auto">
            <Car className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-xl text-ink">No Transport Trips Assigned</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You do not currently have any scheduled group transit trips. When an outing requires transport supervision, the assigned trip and pickup route will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {myTrips.map((trip) => (
            <div key={trip.id} className="ec-card p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E8EFEA]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-ink-muted">{trip.groupName}</span>
                    <StatusBadge status={trip.tripStatus} />
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F9F6] border border-[#E3EBE6]">
                      Driver: {trip.driverAcceptance}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl text-ink">{trip.activityTitle}</h3>
                  <p className="text-xs text-ink-muted mt-1 flex items-center gap-1.5">
                    <Car className="w-4 h-4 text-primary" /> {trip.vehicle} • Driver: {trip.driverName}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {trip.tripStatus !== 'Arrived at destination' && trip.tripStatus !== 'Trip completed' && (
                    <button
                      type="button"
                      onClick={() => updateTripStatus(trip.id, 'Arrived at destination')}
                      className="ec-btn-secondary text-xs py-2 px-3.5"
                    >
                      Mark Group Arrived at Venue
                    </button>
                  )}
                  {trip.tripStatus !== 'Trip completed' && (
                    <button
                      type="button"
                      onClick={() => updateTripStatus(trip.id, 'Trip completed')}
                      className="ec-btn-primary text-xs py-2 px-3.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Complete Trip
                    </button>
                  )}
                </div>
              </div>

              {/* Multi-stop Check-in/out List */}
              <div className="space-y-3">
                {(trip.stops || []).map((stop) => (
                  <div
                    key={stop.seniorId}
                    className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                          {stop.order}
                        </span>
                        <p className="font-bold text-ink">{stop.seniorName}</p>
                        <StatusBadge status={stop.checkInStatus} />
                      </div>
                      <p className="text-xs text-ink-muted flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-primary" /> {stop.address} • ETA: {stop.eta}
                      </p>
                      <div className="flex flex-wrap gap-3 text-[11px] text-ink-muted pt-1">
                        {stop.pickedUpAt && (
                          <span className="flex items-center gap-1 text-primary font-semibold">
                            <Clock className="w-3 h-3" /> Picked Up: {stop.pickedUpAt}
                          </span>
                        )}
                        {stop.arrivedVenueAt && (
                          <span className="flex items-center gap-1 text-primary font-semibold">
                            <Clock className="w-3 h-3" /> At Venue: {stop.arrivedVenueAt}
                          </span>
                        )}
                        {stop.droppedOffAt && (
                          <span className="flex items-center gap-1 text-primary font-semibold">
                            <Clock className="w-3 h-3" /> Dropped Off: {stop.droppedOffAt}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateStopCheckIn(trip.id, stop.seniorId, 'Picked Up')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                          stop.checkInStatus === 'Picked Up'
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-ink border-[#CBD8D1] hover:bg-primary-50'
                        }`}
                      >
                        Mark Picked Up
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStopCheckIn(trip.id, stop.seniorId, 'At Venue')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                          stop.checkInStatus === 'At Venue'
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-ink border-[#CBD8D1] hover:bg-primary-50'
                        }`}
                      >
                        At Venue
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStopCheckIn(trip.id, stop.seniorId, 'Dropped Off')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                          stop.checkInStatus === 'Dropped Off'
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-ink border-[#CBD8D1] hover:bg-primary-50'
                        }`}
                      >
                        Mark Dropped Off
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
