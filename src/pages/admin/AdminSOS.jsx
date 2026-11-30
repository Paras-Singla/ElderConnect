import React from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function AdminSOS() {
  const { sosAlerts, acknowledgeSOSAlert, resolveSOSAlert } = useApp();

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 border-l-4 border-l-danger">
        <h2 className="font-heading font-bold text-2xl text-ink flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-danger" /> SOS & Emergency Incident Management
        </h2>
        <p className="text-sm text-ink-muted">
          Monitor all simulated emergency escalations, verify caretaker acknowledgement, and resolve closed incidents.
        </p>
      </div>

      <div className="space-y-4">
        {sosAlerts.map((alert) => (
          <div key={alert.id} className="ec-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-ink">{alert.id}</span>
                  <StatusBadge status={alert.status} />
                </div>
                <h3 className="font-bold text-xl text-ink mt-1">
                  {alert.seniorName} ({alert.age} yrs) • {alert.activityTitle}
                </h3>
                <p className="text-sm text-ink-muted mt-0.5">{alert.reason}</p>
              </div>
              <div className="text-right text-xs text-ink-muted">
                <p>Alert Time: <strong>{alert.triggeredAt}</strong></p>
                <p>Caretaker: <strong>{alert.caretakerName}</strong></p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F7F9F6] p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div><strong>Location:</strong> {alert.location}</div>
              <div><strong>Emergency Contact:</strong> {alert.emergencyContact}</div>
              <div><strong>Doctor:</strong> {alert.doctorDetails}</div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-ink-muted">
                {alert.resolvedAt
                  ? `Resolved at ${alert.resolvedAt}`
                  : alert.acknowledgedBy
                  ? `Acknowledged by ${alert.acknowledgedBy}`
                  : 'Awaiting acknowledgement'}
              </span>
              <div className="flex gap-2">
                {alert.status === 'Active' && (
                  <button
                    type="button"
                    onClick={() => acknowledgeSOSAlert(alert.id)}
                    className="ec-btn-secondary text-sm py-2"
                  >
                    Acknowledge
                  </button>
                )}
                {alert.status !== 'Resolved' && (
                  <button
                    type="button"
                    onClick={() => resolveSOSAlert(alert.id)}
                    className="ec-btn-primary text-sm py-2"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Mark as Resolved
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
