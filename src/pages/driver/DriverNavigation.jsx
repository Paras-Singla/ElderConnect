import React from 'react';
import { MapPin, Navigation, Flag, ExternalLink, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function DriverNavigation() {
  const { currentUser, currentProfile, drivers, trips, seniors } = useApp();
  const driver =
    currentProfile ||
    drivers.find((d) => d.userId === currentUser?.id || d._id === currentUser?.id || d.id === currentUser?.id);

  const activeTrip =
    trips.find(
      (t) =>
        (t.driverId === driver?.id || t.driverId === driver?._id || t.driverId === currentUser?.id) &&
        t.driverAcceptance === 'Accepted' &&
        t.tripStatus !== 'Trip completed'
    ) ||
    trips.find(
      (t) =>
        (t.driverId === driver?.id || t.driverId === driver?._id || t.driverId === currentUser?.id) &&
        t.driverAcceptance === 'Accepted'
    );

  if (!activeTrip) {
    return (
      <div className="space-y-6">
        <div className="ec-card p-6">
          <h2 className="font-heading font-bold text-2xl text-ink flex items-center gap-2">
            <Navigation className="w-6 h-6 text-primary" /> Multi-Stop Route Navigation
          </h2>
          <p className="text-sm text-ink-muted">
            Live turn-by-turn route visualization and passenger pickup sequencing.
          </p>
        </div>
        <div className="ec-card p-12 text-center space-y-3">
          <Navigation className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-bold text-lg text-ink">No Active Trips in Transit</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You currently have no accepted trip underway. When you accept an assigned transport trip, turn-by-turn navigation and the sequential senior pickup checklist will appear here.
          </p>
        </div>
      </div>
    );
  }

  const fullRouteUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    activeTrip.destination
  )}&waypoints=${activeTrip.stops.map((s) => encodeURIComponent(s.address)).join('%7C')}`;

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink flex items-center gap-2">
            <Navigation className="w-6 h-6 text-primary" /> Multi-Stop Route Navigation
          </h2>
          <p className="text-sm text-ink-muted">
            {activeTrip?.activityTitle} • Destination: <strong>{activeTrip?.destination}</strong>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeTrip && <StatusBadge status={activeTrip.tripStatus} />}
          <a
            href={fullRouteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ec-btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <ExternalLink className="w-4 h-4" /> Open Full Route in Google Maps
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sample Route Map Visualization */}
        <div className="lg:col-span-7 ec-card p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="font-bold text-primary">Live Turn-by-Turn Route Visualizer</span>
            <span>Patiala Pilot Zone • ~6.4 km total</span>
          </div>
          <div className="rounded-2xl overflow-hidden border border-[#DCE6E0] bg-[#EFF6F4]">
            <svg viewBox="0 0 600 360" className="w-full h-auto" aria-label="Sample multi-stop pickup route map">
              <rect width="600" height="360" fill="#EFF6F4" />
              {/* City grid blocks */}
              <rect x="40" y="30" width="140" height="90" rx="12" fill="#E1ECE6" />
              <rect x="220" y="30" width="160" height="80" rx="12" fill="#E1ECE6" />
              <rect x="420" y="40" width="140" height="100" rx="12" fill="#E1ECE6" />
              <rect x="50" y="160" width="160" height="140" rx="12" fill="#E1ECE6" />
              <rect x="260" y="170" width="140" height="130" rx="12" fill="#D9EAE5" />
              <rect x="430" y="190" width="130" height="120" rx="12" fill="#E1ECE6" />

              {/* Route Path */}
              <path
                d="M90 250 C140 180, 190 120, 245 140 C300 160, 330 220, 390 205 C450 190, 480 125, 505 95"
                stroke="#2F6B5F"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="12 8"
                fill="none"
              />

              {/* Stop Pins */}
              {[
                { x: 90, y: 250, label: '1. Model Town' },
                { x: 245, y: 140, label: '2. Rose Ave' },
                { x: 390, y: 205, label: '3. Baradari' },
              ].map((pt, i) => (
                <g key={pt.label} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle r="15" fill="#2F6B5F" stroke="#FFFFFF" strokeWidth="3" />
                  <text y="5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                    {i + 1}
                  </text>
                  <rect x="-46" y="20" width="92" height="22" rx="6" fill="#FFFFFF" />
                  <text y="35" textAnchor="middle" fill="#25352F" fontSize="10" fontWeight="700">
                    {pt.label}
                  </text>
                </g>
              ))}

              {/* Destination Flag */}
              <g transform="translate(505, 95)">
                <circle r="18" fill="#E8B86D" stroke="#FFFFFF" strokeWidth="3" />
                <text y="5" textAnchor="middle" fill="#25352F" fontSize="12" fontWeight="800">
                  ★
                </text>
                <rect x="-56" y="-42" width="112" height="22" rx="6" fill="#25352F" />
                <text y="-27" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
                  Activity Venue
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Turn-by-turn Stop List */}
        <div className="lg:col-span-5 ec-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-ink">Pickup Sequence</h3>
            <span className="text-[11px] text-ink-muted flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Medical notes hidden
            </span>
          </div>

          <div className="space-y-3">
            {activeTrip?.stops.map((st) => {
              const matchedSenior = seniors.find((s) => s.id === st.seniorId);
              const stopNavUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                st.address
              )}`;

              return (
                <div
                  key={st.seniorId}
                  className="p-3.5 rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {st.order}
                      </span>
                      <div>
                        <p className="font-bold text-sm text-ink">{st.seniorName}</p>
                        <p className="text-xs text-ink-muted flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" /> {st.address}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-primary bg-white px-2 py-0.5 rounded-md border border-primary/20 shrink-0">
                      ETA {st.eta}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-[#E8EFEA] text-xs">
                    <span className="text-ink-muted">
                      Mobility: <strong className="text-ink">{matchedSenior?.mobilityLevel || 'Walking Stick'}</strong>
                    </span>
                    <a
                      href={stopNavUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <Navigation className="w-3.5 h-3.5" /> Navigate Stop
                    </a>
                  </div>
                </div>
              );
            })}

            <div className="p-4 rounded-xl bg-[#FDF6E7] border border-accent/40 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Flag className="w-5 h-5 text-accent-dark shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-ink">Final Destination</p>
                  <p className="text-xs text-ink-muted">{activeTrip?.destination}</p>
                </div>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                  activeTrip?.destination || ''
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-ink underline shrink-0 mt-1"
              >
                Directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
