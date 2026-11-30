import React, { useState } from 'react';
import {
  AlertTriangle,
  PhoneCall,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Stethoscope,
  Users,
  Clock,
} from 'lucide-react';
import { Modal, StatusBadge } from './UI';
import { useApp } from '../../context/AppContext';

export function SOSModal({ open, onClose, senior }) {
  const { triggerSOSAlert, acknowledgeSOSAlert, sosAlerts, currentUser } = useApp();
  const [step, setStep] = useState('confirm'); // 'confirm' | 'activated'
  const [reason, setReason] = useState('Need immediate caretaker assistance / feeling unwell');
  const [activeAlert, setActiveAlert] = useState(null);

  const targetSenior = senior;

  const handleConfirmSOS = () => {
    const created = triggerSOSAlert(targetSenior, reason);
    setActiveAlert(created);
    setStep('activated');
  };

  const handleClose = () => {
    setStep('confirm');
    setActiveAlert(null);
    onClose();
  };

  const latestAlert = activeAlert
    ? sosAlerts.find((a) => a.id === activeAlert.id) || activeAlert
    : null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={step === 'confirm' ? 'Confirm Emergency SOS Alert' : 'SIMULATED SOS ALERT ACTIVATED'}
      maxWidth="max-w-xl"
    >
      {step === 'confirm' ? (
        <div className="space-y-5">
          <div className="rounded-2xl bg-danger-light border-2 border-danger/40 p-4 flex items-start gap-3">
            <AlertTriangle className="w-7 h-7 text-danger shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-danger-dark text-base">
                Simulated Emergency Alert Demonstration
              </p>
              <p className="text-sm text-ink mt-1">
                Confirming will display a simulated alert to your assigned Caretaker, linked Family Member, and NGO Admin. No real emergency call or SMS is sent.
              </p>
            </div>
          </div>

          <div>
            <label className="ec-label">What assistance is needed? (Optional)</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="ec-input"
              placeholder="Describe the situation briefly..."
            />
          </div>

          {targetSenior && (
            <div className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-4 text-sm space-y-1.5">
              <p className="font-bold text-ink">Information shared during active SOS (with consent):</p>
              <p className="text-ink-muted">
                <strong>Senior:</strong> {targetSenior.name} ({targetSenior.age} yrs, Blood Group: {targetSenior.bloodGroup})
              </p>
              <p className="text-ink-muted">
                <strong>Emergency Contact:</strong> {targetSenior.emergencyContactName} ({targetSenior.emergencyContactPhone})
              </p>
              <p className="text-ink-muted">
                <strong>Doctor:</strong> {targetSenior.doctorName} ({targetSenior.doctorPhone})
              </p>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button type="button" onClick={handleClose} className="ec-btn-secondary">
              Cancel — I am Safe
            </button>
            <button type="button" onClick={handleConfirmSOS} className="ec-btn-danger">
              <ShieldAlert className="w-5 h-5" /> Confirm Simulated SOS
            </button>
          </div>
        </div>
      ) : (
        latestAlert && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-danger text-white p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center animate-pulse">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
                    Simulated Demo Mode
                  </span>
                  <h4 className="text-xl font-bold mt-1">Emergency Alert Active ({latestAlert.id})</h4>
                </div>
              </div>
              <StatusBadge status={latestAlert.status} />
            </div>

            {/* Simulated Delivery Tracker */}
            <div className="ec-card p-4 bg-[#FAFDFB]">
              <p className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" /> Simulated Alert Delivery Status
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl bg-primary-50 border border-primary/20 p-3">
                  <p className="font-bold text-primary flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Caretaker Notified
                  </p>
                  <p className="text-ink-muted mt-1">{latestAlert.caretakerName}</p>
                </div>
                <div className="rounded-xl bg-primary-50 border border-primary/20 p-3">
                  <p className="font-bold text-primary flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Family Notified
                  </p>
                  <p className="text-ink-muted mt-1">{latestAlert.emergencyContact}</p>
                </div>
                <div className="rounded-xl bg-primary-50 border border-primary/20 p-3">
                  <p className="font-bold text-primary flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> NGO Admin Alerted
                  </p>
                  <p className="text-ink-muted mt-1">Central Dispatch Desk</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-[#E3EBE6] p-3.5 space-y-1">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-danger" /> Location Placeholder
                </p>
                <p className="text-ink-muted">{latestAlert.location}</p>
              </div>
              <div className="rounded-xl border border-[#E3EBE6] p-3.5 space-y-1">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" /> Incident Time
                </p>
                <p className="text-ink-muted">{latestAlert.triggeredAt}</p>
              </div>
              <div className="rounded-xl border border-[#E3EBE6] p-3.5 space-y-1">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4 text-primary" /> Emergency Contact
                </p>
                <p className="text-ink-muted">{latestAlert.emergencyContact}</p>
              </div>
              <div className="rounded-xl border border-[#E3EBE6] p-3.5 space-y-1">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-primary" /> Doctor Details
                </p>
                <p className="text-ink-muted">{latestAlert.doctorDetails}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8EFEA]">
              <span className="text-xs text-ink-muted">
                {latestAlert.acknowledgedBy
                  ? `Acknowledged by ${latestAlert.acknowledgedBy}`
                  : 'Waiting for caretaker / responder acknowledgement'}
              </span>
              <div className="flex gap-2">
                {latestAlert.status === 'Active' && (
                  <button
                    type="button"
                    onClick={() => acknowledgeSOSAlert(latestAlert.id)}
                    className="ec-btn-primary text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Simulate Acknowledgement ({currentUser?.name || 'Responder'})
                  </button>
                )}
                <button type="button" onClick={handleClose} className="ec-btn-secondary text-sm">
                  Close Screen
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </Modal>
  );
}
