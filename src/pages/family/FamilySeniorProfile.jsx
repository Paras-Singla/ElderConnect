import React, { useState } from 'react';
import { UserPlus, Save, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal, StatusBadge } from '../../components/common/UI';

export function FamilySeniorProfile() {
  const { currentUser, currentProfile, seniors, updateSeniorProfile, addLinkedSeniorByFamily } = useApp();
  const linkedIds = currentProfile?.linkedSeniorIds || currentUser?.linkedSeniorIds || [];
  const linkedSeniors = seniors.filter(
    (s) =>
      linkedIds.includes(s.id) ||
      linkedIds.includes(s._id) ||
      s.familyUserId === currentUser?.id ||
      s.familyUserId === currentUser?._id
  );

  const [selectedId, setSelectedId] = useState(linkedSeniors[0]?.id || null);
  const activeSenior =
    seniors.find((s) => s.id === selectedId || s._id === selectedId) || linkedSeniors[0] || null;
  const [form, setForm] = useState(activeSenior ? { ...activeSenior } : {});
  const [createOpen, setCreateOpen] = useState(false);
  const [newSenior, setNewSenior] = useState({
    name: '',
    age: '71',
    phone: '',
    address: '',
    neighborhood: 'Model Town',
    mobilityLevel: 'Walking Stick',
    medicalConditions: '',
    allergies: '',
    govId: '',
    consentRecorded: true,
  });

  React.useEffect(() => {
    if (activeSenior) setForm({ ...activeSenior });
  }, [selectedId, seniors]);

  const handleSave = (e) => {
    e.preventDefault();
    updateSeniorProfile(activeSenior.id, form);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const created = addLinkedSeniorByFamily(newSenior);
    setSelectedId(created.id);
    setCreateOpen(false);
    setNewSenior({
      name: '',
      age: '71',
      phone: '',
      address: '',
      neighborhood: 'Model Town',
      mobilityLevel: 'Walking Stick',
      medicalConditions: '',
      allergies: '',
      govId: '',
      consentRecorded: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">Manage Senior Profiles</h2>
          <p className="text-sm text-ink-muted">
            Create or update linked senior profiles with recorded senior consent.
          </p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="ec-btn-primary text-sm">
          <UserPlus className="w-4 h-4" /> Add New Senior Profile
        </button>
      </div>

      {/* Selector */}
      <div className="flex flex-wrap gap-2.5">
        {linkedSeniors.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelectedId(s.id)}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition-all ${
              s.id === selectedId
                ? 'border-primary bg-primary text-white'
                : 'border-[#E3EBE6] bg-white text-ink'
            }`}
          >
            {s.name} ({s.age} yrs)
          </button>
        ))}
      </div>

      {activeSenior && (
        <form onSubmit={handleSave} className="ec-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8EFEA]">
            <div>
              <h3 className="font-bold text-xl text-ink">{activeSenior.name}</h3>
              <p className="text-xs text-ink-muted">Masked ID: {activeSenior.maskedIdRef}</p>
            </div>
            <StatusBadge status={activeSenior.verificationStatus} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="ec-label">Full Name</label>
              <input
                type="text"
                value={form.name || ''}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Age</label>
              <input
                type="number"
                value={form.age || ''}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Mobile Number</label>
              <input
                type="text"
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Mobility Level</label>
              <select
                value={form.mobilityLevel || 'Independent'}
                onChange={(e) => setForm({ ...form, mobilityLevel: e.target.value })}
                className="ec-input"
              >
                <option>Independent</option>
                <option>Walking Stick</option>
                <option>Wheelchair Friendly</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="ec-label">Home Pickup Address</label>
              <input
                type="text"
                value={form.address || ''}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Medical Conditions</label>
              <input
                type="text"
                value={form.medicalConditions || ''}
                onChange={(e) => setForm({ ...form, medicalConditions: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Allergies</label>
              <input
                type="text"
                value={form.allergies || ''}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Emergency Contact</label>
              <input
                type="text"
                value={form.emergencyContactName || ''}
                onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Emergency Contact Phone</label>
              <input
                type="text"
                value={form.emergencyContactPhone || ''}
                onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                className="ec-input"
              />
            </div>
          </div>

          {/* Consent & Privacy Governance */}
          <div className="rounded-2xl border border-primary/20 bg-[#F4F8F6] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-primary/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <h4 className="font-bold text-base text-ink">Senior Consent & Privacy Governance</h4>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white text-primary border border-primary/20">
                DPDP Act Compliant
              </span>
            </div>

            <p className="text-xs text-ink-muted">
              In accordance with senior citizen protection standards, permissions can be granted or revoked at any time. All updates are logged for safety compliance.
            </p>

            <div className="space-y-3 pt-1">
              <label className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#E0ECE5] cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(form.consent?.familyConsentRecorded)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      consent: { ...form.consent, familyConsentRecorded: e.target.checked },
                    })
                  }
                  className="mt-1 w-4 h-4 accent-primary"
                />
                <div className="text-sm">
                  <p className="font-bold text-ink">Supervised Group Activity & Outing Consent</p>
                  <p className="text-xs text-ink-muted">
                    Authorize senior citizen to be booked for vetted community outings and workshops.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#E0ECE5] cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(form.consent?.shareLocationWithFamily)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      consent: { ...form.consent, shareLocationWithFamily: e.target.checked },
                    })
                  }
                  className="mt-1 w-4 h-4 accent-primary"
                />
                <div className="text-sm">
                  <p className="font-bold text-ink">Live Outing & Vehicle Check-In Status Sharing</p>
                  <p className="text-xs text-ink-muted">
                    Allows family members to track pickup, venue arrival, and safe drop-off milestones.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#E0ECE5] cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(form.consent?.shareMedStatusWithFamily)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      consent: { ...form.consent, shareMedStatusWithFamily: e.target.checked },
                    })
                  }
                  className="mt-1 w-4 h-4 accent-primary"
                />
                <div className="text-sm">
                  <p className="font-bold text-ink">Medication Adherence Visibility</p>
                  <p className="text-xs text-ink-muted">
                    Share daily medication taken/missed logs with family guardians.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#E0ECE5] cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(form.consent?.shareMedicalWithCaretaker)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      consent: { ...form.consent, shareMedicalWithCaretaker: e.target.checked },
                    })
                  }
                  className="mt-1 w-4 h-4 accent-primary"
                />
                <div className="text-sm">
                  <p className="font-bold text-ink">Medical & Allergy Sharing with Assigned Caretaker</p>
                  <p className="text-xs text-ink-muted">
                    Permit assigned field caretakers to view emergency medical notes for safety during outings.
                  </p>
                </div>
              </label>
            </div>

            <div className="text-[11px] text-ink-muted bg-white/70 p-3 rounded-xl border border-primary/10 flex items-center justify-between">
              <span>Consent Record ID: {form.maskedIdRef || 'CON-2026-ENCL'}</span>
              <span>Audit Status: Valid & Active</span>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="submit" className="ec-btn-primary">
              <Save className="w-4 h-4" /> Save Senior Details & Consent
            </button>
          </div>
        </form>
      )}

      {!activeSenior && (
        <div className="ec-card p-12 text-center space-y-4">
          <UserPlus className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-heading font-bold text-xl text-ink">No Senior Profile Linked Yet</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You currently have no senior citizen profiles linked to your family account. Click below to create and link a senior profile with recorded consent.
          </p>
          <button type="button" onClick={() => setCreateOpen(true)} className="ec-btn-primary inline-flex text-sm">
            <UserPlus className="w-4 h-4" /> Add Senior Profile
          </button>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Linked Senior Profile">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="ec-label">Senior Full Name *</label>
              <input
                type="text"
                required
                value={newSenior.name}
                onChange={(e) => setNewSenior({ ...newSenior, name: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Age *</label>
              <input
                type="number"
                required
                value={newSenior.age}
                onChange={(e) => setNewSenior({ ...newSenior, age: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Mobile Number *</label>
              <input
                type="tel"
                required
                value={newSenior.phone}
                onChange={(e) => setNewSenior({ ...newSenior, phone: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Neighborhood</label>
              <select
                value={newSenior.neighborhood}
                onChange={(e) => setNewSenior({ ...newSenior, neighborhood: e.target.value })}
                className="ec-input"
              >
                <option>Model Town</option>
                <option>Baradari Gardens</option>
                <option>Leela Bhawan</option>
                <option>Urban Estate</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="ec-label">Pickup Address *</label>
              <input
                type="text"
                required
                value={newSenior.address}
                onChange={(e) => setNewSenior({ ...newSenior, address: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Medical Notes</label>
              <input
                type="text"
                value={newSenior.medicalConditions}
                onChange={(e) => setNewSenior({ ...newSenior, medicalConditions: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Aadhaar / Gov ID (Masked)</label>
              <input
                type="text"
                value={newSenior.govId}
                onChange={(e) => setNewSenior({ ...newSenior, govId: e.target.value })}
                className="ec-input"
                placeholder="Last 4 digits stored masked"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={newSenior.consentRecorded}
              onChange={(e) => setNewSenior({ ...newSenior, consentRecorded: e.target.checked })}
              className="mt-1 w-4 h-4 accent-primary"
            />
            <span>Senior’s explicit consent has been recorded for profile creation & activity bookings.</span>
          </label>

          <button type="submit" className="ec-btn-primary w-full">
            Create Senior Profile
          </button>
        </form>
      </Modal>
    </div>
  );
}
