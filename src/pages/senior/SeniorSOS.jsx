import React, { useState } from 'react';
import { ShieldAlert, PhoneCall, Stethoscope, MapPin, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SOSModal } from '../../components/common/SOSModal';
import { StatusBadge } from '../../components/common/UI';

export function SeniorSOS() {
  const { seniors, currentUser, currentProfile, sosAlerts, acknowledgeSOSAlert } = useApp();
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
      emergencyContactName: 'Family Caregiver',
      emergencyContactPhone: 'Contact registered caregiver',
      doctorName: 'Primary Care Physician',
      doctorPhone: 'Not provided',
      neighborhood: 'Registered Residence',
      address: 'Residence on file',
    };
  const [sosOpen, setSosOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-danger-light border-2 border-danger/40 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-danger text-white uppercase">
            Simulated Emergency SOS System
          </span>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-danger-dark">
            Need Immediate Help During an Outing?
          </h2>
          <p className="text-base text-ink max-w-2xl">
            Pressing the button below opens a confirmation dialog. Once confirmed, a <strong>simulated SOS alert</strong> notifies your assigned Caretaker, linked Family Member, and NGO Admin with your location and emergency contacts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSosOpen(true)}
          className="ec-btn-danger px-8 py-5 text-xl shadow-lg shrink-0"
        >
          <ShieldAlert className="w-7 h-7" /> Trigger SOS Alert
        </button>
      </div>

      {/* Emergency Profile Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="ec-card p-5 space-y-1.5">
          <p className="font-bold text-ink flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-primary" /> Emergency Contact
          </p>
          <p className="text-base font-semibold text-ink">{senior.emergencyContactName}</p>
          <p className="text-sm text-ink-muted">{senior.emergencyContactPhone}</p>
        </div>
        <div className="ec-card p-5 space-y-1.5">
          <p className="font-bold text-ink flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary" /> Doctor Details
          </p>
          <p className="text-base font-semibold text-ink">{senior.doctorName}</p>
          <p className="text-sm text-ink-muted">{senior.doctorPhone}</p>
        </div>
        <div className="ec-card p-5 space-y-1.5">
          <p className="font-bold text-ink flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" /> Home Neighborhood
          </p>
          <p className="text-base font-semibold text-ink">{senior.neighborhood}</p>
          <p className="text-sm text-ink-muted">{senior.address}</p>
        </div>
      </div>

      {/* Simulated SOS History */}
      <div className="ec-card p-6 space-y-4">
        <h3 className="font-heading font-bold text-xl text-ink">Simulated SOS Incident Log</h3>
        <div className="space-y-3">
          {sosAlerts.map((alert) => (
            <div key={alert.id} className="rounded-2xl border border-[#E3EBE6] p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-ink">{alert.id}</span>
                  <StatusBadge status={alert.status} />
                </div>
                <p className="text-sm text-ink">{alert.seniorName} — {alert.reason}</p>
                <p className="text-xs text-ink-muted">
                  Time: {alert.triggeredAt} • Location: {alert.location}
                </p>
              </div>
              {alert.status === 'Active' && (
                <button
                  type="button"
                  onClick={() => acknowledgeSOSAlert(alert.id)}
                  className="ec-btn-primary text-sm py-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Acknowledge (Demo)
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <SOSModal open={sosOpen} onClose={() => setSosOpen(false)} senior={senior} />
    </div>
  );
}
