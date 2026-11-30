import React, { useState } from 'react';
import { Pill, CheckCircle2, AlertTriangle, Plus, BellRing } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, Modal } from '../../components/common/UI';

export function SeniorMedications() {
  const {
    medications,
    seniors,
    currentUser,
    currentProfile,
    markMedicationTaken,
    simulateMissedMedication,
    addMedicationReminder,
  } = useApp();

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
    };
  const myMeds = medications.filter(
    (m) =>
      m.seniorId === senior?.id ||
      m.seniorId === senior?._id ||
      m.seniorId === currentUser?.id
  );

  const [addOpen, setAddOpen] = useState(false);
  const [newMed, setNewMed] = useState({
    medicineName: '',
    dosage: '1 Tablet',
    time: '08:00 AM',
    frequency: 'Daily',
    notes: '',
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newMed.medicineName.trim()) return;
    addMedicationReminder({
      ...newMed,
      seniorId: senior.id,
      seniorName: senior.name,
      duringActivity: null,
    });
    setNewMed({ medicineName: '', dosage: '1 Tablet', time: '08:00 AM', frequency: 'Daily', notes: '' });
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">Medication Reminders</h2>
          <p className="text-base text-ink-muted">
            Tap <strong>Mark as Taken</strong> when you take your dose. Missed doses trigger a gentle second reminder & caretaker alert.
          </p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="ec-btn-primary">
          <Plus className="w-5 h-5" /> Add Medication
        </button>
      </div>

      {myMeds.length === 0 ? (
        <div className="ec-card p-12 text-center space-y-3">
          <Pill className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-bold text-lg text-ink">No Medications Logged</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Add your daily medications or supplements to receive automated timely reminders and ensure assigned outing caretakers have essential health context.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myMeds.map((med) => (
            <div
              key={med.id}
              className={`ec-card p-6 space-y-4 ${
                med.status === 'Missed'
                  ? 'border-2 border-danger/50 bg-danger-light/30'
                  : med.status === 'Due'
                  ? 'border-2 border-accent bg-[#FDF9EE]'
                  : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
                    <Pill className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-ink">{med.medicineName}</h3>
                    <p className="text-base text-ink-muted">{med.dosage}</p>
                  </div>
                </div>
                <StatusBadge status={med.status} />
              </div>

              <div className="rounded-xl bg-white border border-[#E3EBE6] p-3.5 text-sm space-y-1">
                <p><strong>Reminder Time:</strong> {med.time} ({med.frequency})</p>
                {med.duringActivity && (
                  <p className="text-primary font-semibold">
                    Activity Window: {med.duringActivity}
                  </p>
                )}
                {med.notes && <p className="text-ink-muted">{med.notes}</p>}
                {med.takenAt && (
                  <p className="text-primary font-bold">✓ Marked as Taken at {med.takenAt}</p>
                )}
              </div>

              {med.secondReminderSent && (
                <div className="rounded-xl bg-danger-light border border-danger/30 p-3 text-xs text-danger-dark flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Simulated 15-min second reminder sent. Caretaker has been notified to check on you.
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 pt-1">
                {med.status !== 'Taken' && (
                  <button
                    type="button"
                    onClick={() => markMedicationTaken(med.id)}
                    className="ec-btn-primary flex-1"
                  >
                    <CheckCircle2 className="w-5 h-5" /> Mark as Taken
                  </button>
                )}
                {med.status === 'Due' && (
                  <button
                    type="button"
                    onClick={() => simulateMissedMedication(med.id)}
                    className="ec-btn-secondary text-sm"
                    title="Demonstrate missed medication escalation"
                  >
                    <BellRing className="w-4 h-4" /> Simulate Missed Alert
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Medication Reminder" maxWidth="max-w-md">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="ec-label">Medicine Name *</label>
            <input
              type="text"
              required
              value={newMed.medicineName}
              onChange={(e) => setNewMed({ ...newMed, medicineName: e.target.value })}
              className="ec-input"
              placeholder="e.g. Vitamin B12"
            />
          </div>
          <div>
            <label className="ec-label">Dosage</label>
            <input
              type="text"
              value={newMed.dosage}
              onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
              className="ec-input"
              placeholder="e.g. 1 Tablet after lunch"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ec-label">Reminder Time</label>
              <input
                type="text"
                value={newMed.time}
                onChange={(e) => setNewMed({ ...newMed, time: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Frequency</label>
              <select
                value={newMed.frequency}
                onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })}
                className="ec-input"
              >
                <option>Daily</option>
                <option>Twice Daily</option>
                <option>Weekly</option>
              </select>
            </div>
          </div>
          <div>
            <label className="ec-label">Instructions / Notes</label>
            <input
              type="text"
              value={newMed.notes}
              onChange={(e) => setNewMed({ ...newMed, notes: e.target.value })}
              className="ec-input"
              placeholder="Take with warm water"
            />
          </div>
          <button type="submit" className="ec-btn-primary w-full">
            Save Medication Reminder
          </button>
        </form>
      </Modal>
    </div>
  );
}
