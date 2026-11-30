import React from 'react';
import { Car, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function AdminTransport() {
  const { trips } = useApp();

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Transport & Multi-Stop Trip Overview</h2>
        <p className="text-sm text-ink-muted">
          Track active pickup routes, assigned drivers, caretaker check-ins, and vehicle status.
        </p>
      </div>

      <div className="space-y-4">
        {trips.map((tr) => (
          <div key={tr.id} className="ec-card p-6 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-primary" />
                  <span className="font-bold text-sm text-ink">{tr.groupName}</span>
                  <StatusBadge status={tr.tripStatus} />
                  <StatusBadge status={tr.driverAcceptance} />
                </div>
                <h3 className="font-bold text-lg text-ink mt-1">{tr.activityTitle}</h3>
                <p className="text-xs text-ink-muted">
                  Driver: <strong>{tr.driverName}</strong> ({tr.vehicle}) • Caretaker: <strong>{tr.caretakerName}</strong>
                </p>
              </div>
              <span className="text-xs font-semibold text-ink-muted">{tr.date} • {tr.pickupWindow}</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {tr.stops.map((st) => (
                <div key={st.seniorId} className="px-3 py-2 rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] text-xs flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <span>#{st.order} {st.seniorName}</span>
                  <StatusBadge status={st.checkInStatus} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
