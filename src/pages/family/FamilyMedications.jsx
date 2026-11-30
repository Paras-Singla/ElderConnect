import React from 'react';
import { Pill, Lock, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function FamilyMedications() {
  const { currentUser, currentProfile, seniors, medications } = useApp();
  const linkedIds = currentProfile?.linkedSeniorIds || currentUser?.linkedSeniorIds || [];
  const linkedSeniors = seniors.filter(
    (s) =>
      linkedIds.includes(s.id) ||
      linkedIds.includes(s._id) ||
      s.familyUserId === currentUser?.id ||
      s.familyUserId === currentUser?._id
  );

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Medication Status (Consent-Based)</h2>
        <p className="text-sm text-ink-muted">
          Medication adherence is visible only when the senior citizen has enabled family medication sharing in their consent settings.
        </p>
      </div>

      {linkedSeniors.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-3">
          <Pill className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-bold text-lg text-ink">No Senior Profiles Linked</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You haven't linked any senior family members yet. Once linked with recorded consent, their daily medication adherence and reminders will be viewable here.
          </p>
        </div>
      ) : (
        linkedSeniors.map((senior) => {
          const hasConsent = senior.consent?.shareMedStatusWithFamily;
          const meds = medications.filter(
            (m) =>
              m.seniorId === senior.id ||
              m.seniorId === senior._id
          );

          return (
            <div key={senior.id} className="ec-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-ink">{senior.name}</h3>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    hasConsent ? 'bg-primary-50 text-primary' : 'bg-danger-light text-danger'
                  }`}
                >
                  {hasConsent ? 'Consent Enabled' : 'Hidden by Senior Privacy Settings'}
                </span>
              </div>

              {!hasConsent ? (
                <div className="rounded-xl bg-[#F7F9F6] p-5 flex items-center gap-3 text-sm text-ink-muted">
                  <Lock className="w-5 h-5 text-ink-light" />
                  <span>{senior.name} has restricted medication log visibility.</span>
                </div>
              ) : meds.length === 0 ? (
                <div className="rounded-xl bg-[#F7F9F6] p-5 text-center text-sm text-ink-muted">
                  No medications scheduled for {senior.name}.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {meds.map((med) => (
                    <div key={med.id} className="rounded-xl border border-[#E3EBE6] p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Pill className="w-4 h-4 text-primary" />
                          <p className="font-bold text-ink">{med.medicineName}</p>
                        </div>
                        <StatusBadge status={med.status} />
                      </div>
                      <p className="text-xs text-ink-muted">
                        {med.dosage} • Due: {med.time}
                      </p>
                      {med.takenAt && (
                        <p className="text-xs font-bold text-primary">Marked Taken at {med.takenAt}</p>
                      )}
                      {med.status === 'Missed' && (
                        <p className="text-xs font-semibold text-danger flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> Missed dose — Caretaker notified
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
