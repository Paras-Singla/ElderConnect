import React from 'react';
import { Link } from 'react-router-dom';
import { Car, MapPin, Users, CheckCircle2, Navigation, Clock, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

const TRIP_STAGES = [
  'On the way',
  'Arrived at pickup',
  'Passengers picked up',
  'Arrived at destination',
  'Trip completed',
];

export function DriverOverview() {
  const { currentUser, currentProfile, drivers, trips, respondToTrip, updateTripStatus } = useApp();

  const driver =
    currentProfile ||
    drivers.find((d) => d.userId === currentUser?.id || d._id === currentUser?.id || d.id === currentUser?.id) || {
      name: currentUser?.name || 'Driver',
      vehicleModel: 'Accessible Transit Vehicle',
      vehicleNumber: 'Pending Verification',
      verificationStatus: currentUser?.verificationStatus || 'Pending',
      seatCapacity: 4,
    };

  const isPending = driver.verificationStatus === 'Pending' || driver.verificationStatus === 'Under Review';

  const myTrips = trips.filter(
    (t) =>
      t.driverId === driver?.id ||
      t.driverId === driver?._id ||
      t.driverId === currentUser?.id
  );

  const pendingRequests = myTrips.filter((t) => t.driverAcceptance === 'Pending');
  const activeTrip = myTrips.find(
    (t) => t.driverAcceptance === 'Accepted' && t.tripStatus !== 'Trip completed'
  );
  const completedTrips = myTrips.filter((t) => t.tripStatus === 'Trip completed');

  return (
    <div className="space-y-6">
      {/* Verification Notice */}
      {isPending && (
        <div className="rounded-2xl bg-[#FFF9EC] border-2 border-accent/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent-dark shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-ink">Driver Profile Pending NGO Approval</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Your driving license and vehicle registration documents are being verified by the NGO administration. Once approved, passenger trips will be dispatched to your account.
              </p>
            </div>
          </div>
          <Link to="/driver/profile" className="ec-btn-secondary text-xs py-2 px-3.5 shrink-0">
            View Vehicle Details
          </Link>
        </div>
      )}

      {/* Driver Welcome */}
      <div className="ec-card p-6 bg-gradient-to-r from-[#EFF6F4] to-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary text-white">
              {driver.vehicleModel || 'Transit Vehicle'} • {driver.vehicleNumber || 'Pending'}
            </span>
            <StatusBadge status={driver.verificationStatus || 'Pending'} />
          </div>
          <h2 className="font-heading font-bold text-2xl text-ink mt-2">
            Hello, {currentUser?.name || driver.name}
          </h2>
          <p className="text-sm text-ink-muted">
            Transportation-only view: pickup order, passenger count, and essential boarding notes.
          </p>
        </div>
        <Link to="/driver/navigation" className="ec-btn-primary text-sm">
          <Navigation className="w-4 h-4" /> Open Route Map
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ec-card p-4">
          <p className="text-2xl font-bold text-primary">{activeTrip ? 1 : 0}</p>
          <p className="text-xs text-ink-muted">Active Trip Today</p>
        </div>
        <div className="ec-card p-4">
          <p className="text-2xl font-bold text-accent-dark">{pendingRequests.length}</p>
          <p className="text-xs text-ink-muted">Pending Trip Requests</p>
        </div>
        <div className="ec-card p-4">
          <p className="text-2xl font-bold text-ink">{activeTrip ? activeTrip.stops?.length || 0 : 0}</p>
          <p className="text-xs text-ink-muted">Upcoming Pickups</p>
        </div>
        <div className="ec-card p-4">
          <p className="text-2xl font-bold text-ink">{completedTrips.length}</p>
          <p className="text-xs text-ink-muted">Completed Trips</p>
        </div>
      </div>

      {/* Pending Trip Requests */}
      {pendingRequests.length > 0 && (
        <div className="ec-card p-6 space-y-4 border-2 border-accent/40 bg-[#FFFDF9]">
          <h3 className="font-bold text-lg text-ink flex items-center gap-2">
            <Clock className="w-5 h-5 text-accent-dark" /> Incoming Trip Assignment Requests ({pendingRequests.length})
          </h3>
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div key={req.id} className="p-4 rounded-xl bg-white border border-[#E3EBE6] flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-ink">{req.activityTitle}</p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {req.date} • Pickup Window: {req.pickupWindow} • {req.stops?.length || 0} passengers • Caretaker: {req.caretakerName}
                  </p>
                  <p className="text-xs text-ink-muted flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> Destination: {req.destination}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => respondToTrip(req.id, false)}
                    className="ec-btn-secondary text-xs py-2 px-3"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => respondToTrip(req.id, true)}
                    className="ec-btn-primary text-xs py-2 px-3"
                  >
                    Accept Trip Assignment
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Trip Workflow */}
      <div className="ec-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-lg text-ink flex items-center gap-2">
            <Car className="w-5 h-5 text-primary" /> Active Transit Mission
          </h3>
          {activeTrip && <StatusBadge status={activeTrip.tripStatus} />}
        </div>

        {!activeTrip ? (
          <div className="p-8 text-center rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] space-y-2">
            <p className="font-bold text-sm text-ink">No Active Trips in Transit Right Now</p>
            <p className="text-xs text-ink-muted">
              When an assigned group outing is underway, the live multi-stop pickup sequence and navigation will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm bg-[#F7F9F6] p-4 rounded-xl">
              <div>
                <p className="font-bold text-ink">{activeTrip.activityTitle}</p>
                <p className="text-xs text-ink-muted">{activeTrip.groupName} • Destination: {activeTrip.destination}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-primary">Caretaker Onboard: {activeTrip.caretakerName}</p>
                <p className="text-xs text-ink-muted">Vehicle: {activeTrip.vehicle}</p>
              </div>
            </div>

            {/* Trip Stages Progression */}
            <div>
              <p className="text-xs font-bold text-ink-muted mb-2">Advance Trip Stage:</p>
              <div className="flex flex-wrap gap-2">
                {TRIP_STAGES.map((stg) => {
                  const isCurrent = activeTrip.tripStatus === stg;
                  return (
                    <button
                      key={stg}
                      type="button"
                      onClick={() => updateTripStatus(activeTrip.id, stg)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        isCurrent
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-ink border-[#CBD8D1] hover:bg-primary-50'
                      }`}
                    >
                      {stg}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stops Preview */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-ink-muted">Passenger Pickup Sequence:</p>
              {(activeTrip.stops || []).map((stop) => (
                <div key={stop.seniorId} className="p-3.5 rounded-xl border border-[#E3EBE6] bg-white flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-primary text-white font-bold flex items-center justify-center">
                      {stop.order}
                    </span>
                    <div>
                      <p className="font-bold text-ink">{stop.seniorName}</p>
                      <p className="text-ink-muted">{stop.address}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">ETA {stop.eta}</p>
                    <StatusBadge status={stop.checkInStatus} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
