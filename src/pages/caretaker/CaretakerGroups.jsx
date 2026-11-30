import React, { useState } from 'react';
import { Users, MapPin, HeartPulse, Car, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, Modal } from '../../components/common/UI';

export function CaretakerGroups() {
  const { currentUser, currentProfile, caretakers, groups, seniors, drivers, trips, bookTransportForGroup } = useApp();

  const caretaker =
    currentProfile ||
    caretakers.find((c) => c.userId === currentUser?.id || c._id === currentUser?.id || c.id === currentUser?.id);

  const myGroups = groups.filter(
    (g) =>
      g.caretakerId === caretaker?.id ||
      g.caretakerId === caretaker?._id ||
      g.assignedCaretakerId === currentUser?.id ||
      g.assignedCaretakerId === caretaker?._id
  );

  const [transportGroup, setTransportGroup] = useState(null);
  const [selectedDriverId, setSelectedDriverId] = useState(drivers[0]?.id || '');

  const handleBookTransport = (e) => {
    e.preventDefault();
    if (!transportGroup || !selectedDriverId) return;
    bookTransportForGroup(transportGroup.id, selectedDriverId);
    setTransportGroup(null);
  };

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">My Assigned Groups</h2>
        <p className="text-sm text-ink-muted">
          Role-scoped view: you only see groups assigned to your profile, along with consented health & safety notes and pickup addresses.
        </p>
      </div>

      {myGroups.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-xl text-ink">No Outing Groups Assigned Yet</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You do not currently have any senior outing groups assigned to your caretaker profile. Once an administrator approves your verification and assigns you to a group, all member details will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {myGroups.map((grp) => {
            const hasTrip = trips.some((t) => t.groupId === grp.id || t.groupId === grp._id);
            return (
              <div key={grp.id} className="ec-card p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E8EFEA]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-50 text-primary">
                        {grp.type} Group
                      </span>
                      <StatusBadge status={grp.status} />
                    </div>
                    <h3 className="font-bold text-xl text-ink">{grp.name}</h3>
                    <p className="text-sm text-ink-muted">
                      {grp.activityTitle} • {grp.matchingCriteria?.preferredTiming || 'Morning'}
                    </p>
                  </div>

                  {!hasTrip ? (
                    <button
                      type="button"
                      onClick={() => setTransportGroup(grp)}
                      className="ec-btn-primary text-sm"
                    >
                      <Car className="w-4 h-4" /> Book Multi-Stop Transport
                    </button>
                  ) : (
                    <span className="px-3.5 py-2 rounded-xl bg-primary-50 text-primary text-xs font-bold">
                      ✓ Transport Scheduled
                    </span>
                  )}
                </div>

                {/* Member Roster with Consent-Scoped Medical Notes */}
                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-ink">Assigned Senior Citizens ({grp.members?.length || 0})</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {(grp.members || []).map((m) => {
                      const matchedSenior = seniors.find((s) => s.id === m.seniorId || s._id === m.seniorId);
                      const hasMedicalConsent = matchedSenior?.consent?.shareMedicalWithCaretaker !== false;

                      return (
                        <div key={m.seniorId} className="p-4 rounded-xl border border-[#E3EBE6] bg-[#F7F9F6] space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-ink">{m.name}</p>
                              <p className="text-xs text-ink-muted flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3.5 h-3.5 text-primary" /> {m.neighborhood} • {m.mobility}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#CBD8D1]">
                              {m.paid ? 'Paid' : 'Unpaid'}
                            </span>
                          </div>

                          {/* Consented Medical Notes */}
                          <div className="pt-2 border-t border-[#E3EBE6] text-xs">
                            {hasMedicalConsent ? (
                              <div className="space-y-1 text-ink">
                                <p className="font-semibold text-primary flex items-center gap-1">
                                  <HeartPulse className="w-3.5 h-3.5" /> Consented Medical Notes:
                                </p>
                                <p className="text-ink-muted">
                                  Conditions: <strong>{matchedSenior?.medicalConditions || 'None reported'}</strong>
                                </p>
                                <p className="text-ink-muted">
                                  Allergies: <strong>{matchedSenior?.allergies || 'None'}</strong>
                                </p>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-ink-light">
                                <Lock className="w-3.5 h-3.5" />
                                <span>Senior has not consented to share medical details.</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Transport Booking Modal */}
      <Modal open={Boolean(transportGroup)} onClose={() => setTransportGroup(null)} title="Schedule Group Transport">
        <form onSubmit={handleBookTransport} className="space-y-4">
          <p className="text-sm text-ink-muted">
            Request an accessible vehicle for <strong>{transportGroup?.name}</strong>. The assigned driver will receive the pickup sequence with navigation directions.
          </p>

          <div>
            <label className="ec-label">Select Verified Driver</label>
            <select
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="ec-input"
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.vehicleModel} ({d.vehicleNumber}) • {d.wheelchairRamp ? '♿ Wheelchair Ramp' : 'Standard'}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setTransportGroup(null)} className="ec-btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" className="ec-btn-primary text-sm">
              Confirm Transport Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
