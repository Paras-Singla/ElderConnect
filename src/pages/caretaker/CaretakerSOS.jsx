import React from 'react';
import { ShieldAlert, CheckCircle2, PhoneCall, Stethoscope, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function CaretakerSOS() {
  const { sosAlerts, acknowledgeSOSAlert, resolveSOSAlert } = useApp();

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 border-l-4 border-l-danger">
        <h2 className="font-heading font-bold text-2xl text-ink flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-danger" /> Caretaker SOS & Emergency Response
        </h2>
        <p className="text-sm text-ink-muted mt-1">
          Emergency medical & doctor details are released only while an SOS alert is active. All alerts here are simulated demonstrations.
        </p>
      </div>

      <div className="space-y-4">
        {sosAlerts.map((alert) => (
          <div key={alert.id} className="ec-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-ink">{alert.id}</span>
                  <StatusBadge status={alert.status} />
                </div>
                <h3 className="font-bold text-xl text-ink mt-1">
                  {alert.seniorName} ({alert.age} yrs) — {alert.activityTitle}
                </h3>
                <p className="text-sm text-ink-muted mt-0.5">{alert.reason}</p>
              </div>
              <span className="text-xs text-ink-muted">Triggered: {alert.triggeredAt}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-[#F7F9F6] p-4 rounded-xl">
              <p className="flex items-start gap-1.5">
                <MapPin className="w-4 h-4 text-danger shrink-0" />
                <span><strong>Location:</strong> {alert.location}</span>
              </p>
              <p className="flex items-start gap-1.5">
                <PhoneCall className="w-4 h-4 text-primary shrink-0" />
                <span><strong>Emergency Contact:</strong> {alert.emergencyContact}</span>
              </p>
              <p className="flex items-start gap-1.5">
                <Stethoscope className="w-4 h-4 text-primary shrink-0" />
                <span><strong>Doctor:</strong> {alert.doctorDetails}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-ink-muted">
                {alert.acknowledgedBy ? `Acknowledged: ${alert.acknowledgedBy}` : 'Pending acknowledgement'}
              </span>
              <div className="flex gap-2.5">
                {alert.status === 'Active' && (
                  <button
                    type="button"
                    onClick={() => acknowledgeSOSAlert(alert.id)}
                    className="ec-btn-danger text-sm py-2 px-4"
                  >
                    Acknowledge Alert
                  </button>
                )}
                {alert.status !== 'Resolved' && (
                  <button
                    type="button"
                    onClick={() => resolveSOSAlert(alert.id)}
                    className="ec-btn-primary text-sm py-2 px-4"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Mark Incident Resolved
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
