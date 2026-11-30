import React from 'react';
import { Pill, AlertTriangle, CheckCircle2, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function CaretakerMedications() {
  const { medications, seniors, markMedicationTaken } = useApp();

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Medication Management (Authorized View)</h2>
        <p className="text-sm text-ink-muted">
          View medication reminders falling due during active outings and respond to missed-dose alerts.
        </p>
      </div>

      {medications.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mx-auto">
            <Pill className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-ink">No Scheduled Medications</h3>
          <p className="text-sm text-ink-muted">
            There are currently no medication schedules recorded for your assigned seniors.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {medications.map((med) => {
          const senior = seniors.find((s) => s.id === med.seniorId);
          const authorized = senior?.consent?.shareMedicalWithCaretaker !== false;

          return (
            <div
              key={med.id}
              className={`ec-card p-5 space-y-3 ${
                med.status === 'Missed' ? 'border-2 border-danger/50 bg-danger-light/20' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-primary">{med.seniorName}</p>
                  <h3 className="font-bold text-lg text-ink flex items-center gap-2">
                    <Pill className="w-4 h-4 text-primary" /> {authorized ? med.medicineName : 'Authorized Dose Only'}
                  </h3>
                </div>
                <StatusBadge status={med.status} />
              </div>

              {!authorized ? (
                <p className="text-xs text-ink-muted flex items-center gap-1.5">
                  <Lock className="w-4 h-4" /> Details restricted by senior consent.
                </p>
              ) : (
                <>
                  <p className="text-xs text-ink-muted">
                    {med.dosage} • Due: <strong>{med.time}</strong>
                    {med.duringActivity ? ` • During: ${med.duringActivity}` : ''}
                  </p>
                  {med.status === 'Missed' && (
                    <div className="rounded-xl bg-danger-light p-3 text-xs text-danger-dark flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Missed dose alert! Please remind {med.seniorName} gently.</span>
                    </div>
                  )}
                  {med.status !== 'Taken' && (
                    <button
                      type="button"
                      onClick={() => markMedicationTaken(med.id)}
                      className="ec-btn-primary text-xs py-2 px-4"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Confirm Dose Assisted / Taken
                    </button>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    )}
  </div>
);
}
