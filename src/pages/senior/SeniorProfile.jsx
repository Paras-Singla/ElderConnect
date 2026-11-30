import React, { useState } from 'react';
import {
  UserCircle,
  HeartPulse,
  Sparkles,
  Accessibility,
  PhoneCall,
  Lock,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

const ALL_INTERESTS = [
  'Temple Visit',
  'Park Walk',
  'Pottery',
  'Knitting',
  'Yoga',
  'Painting',
  'Cultural Events',
  'Museum Tours',
];

export function SeniorProfile() {
  const { seniors, currentUser, currentProfile, updateSeniorProfile } = useApp();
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
      phone: currentUser?.phone || '',
      maskedIdRef: 'SC-NEW',
      verificationStatus: 'Pending',
      neighborhood: 'Not set',
      interests: [],
    };

  const [form, setForm] = useState({ ...senior });
  const [activeTab, setActiveTab] = useState('basic');

  const initials = (senior.name || 'S')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2) || 'S';

  const toggleInterest = (item) => {
    const current = form.interests || [];
    const next = current.includes(item)
      ? current.filter((i) => i !== item)
      : [...current, item];
    setForm({ ...form, interests: next });
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSeniorProfile(senior.id, form);
  };

  const sections = [
    { id: 'basic', label: 'Basic Info', icon: UserCircle },
    { id: 'health', label: 'Health & Safety', icon: HeartPulse },
    { id: 'interests', label: 'Interests', icon: Sparkles },
    { id: 'mobility', label: 'Mobility Info', icon: Accessibility },
    { id: 'emergency', label: 'Emergency Contacts', icon: PhoneCall },
    { id: 'consent', label: 'Security & Consent', icon: Lock },
  ];

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary text-white font-bold text-2xl flex items-center justify-center">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading font-bold text-2xl text-ink">{senior.name}</h2>
              <StatusBadge status={senior.verificationStatus} />
            </div>
            <p className="text-sm text-ink-muted mt-0.5">
              Masked Aadhaar Ref: <strong>{senior.maskedIdRef}</strong> • {senior.neighborhood}
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary-50 text-primary text-sm font-bold">
          <ShieldCheck className="w-5 h-5" /> ID Verified (Masked Only)
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveTab(sec.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                activeTab === sec.id
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-white border border-[#CBD8D1] text-ink hover:bg-primary-50'
              }`}
            >
              <Icon className="w-4 h-4" /> {sec.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="ec-card p-6 sm:p-8 space-y-6">
        {activeTab === 'basic' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="ec-label">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Age</label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Mobile Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Neighborhood</label>
              <select
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                className="ec-input"
              >
                <option>Model Town</option>
                <option>Baradari Gardens</option>
                <option>Leela Bhawan</option>
                <option>Urban Estate</option>
                <option>Rajpura Road</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="ec-label">Pickup Home Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="ec-input"
              />
            </div>
          </div>
        )}

        {activeTab === 'health' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="ec-label">Blood Group</label>
              <input
                type="text"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Known Allergies</label>
              <input
                type="text"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                className="ec-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="ec-label">Medical Conditions & Care Notes</label>
              <textarea
                rows={3}
                value={form.medicalConditions}
                onChange={(e) => setForm({ ...form, medicalConditions: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Family Doctor Name</label>
              <input
                type="text"
                value={form.doctorName}
                onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Doctor Phone</label>
              <input
                type="text"
                value={form.doctorPhone}
                onChange={(e) => setForm({ ...form, doctorPhone: e.target.value })}
                className="ec-input"
              />
            </div>
          </div>
        )}

        {activeTab === 'interests' && (
          <div className="space-y-4">
            <p className="text-base text-ink-muted">
              Select activities you enjoy so we can recommend outings and match compatible groups:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ALL_INTERESTS.map((interest) => {
                const selected = (form.interests || []).includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`p-4 rounded-2xl border-2 font-bold text-sm transition-all ${
                      selected
                        ? 'border-primary bg-primary text-white'
                        : 'border-[#E3EBE6] bg-white text-ink hover:border-secondary'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'mobility' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="ec-label">Mobility Support Level</label>
              <select
                value={form.mobilityLevel}
                onChange={(e) => setForm({ ...form, mobilityLevel: e.target.value })}
                className="ec-input"
              >
                <option>Independent</option>
                <option>Walking Stick</option>
                <option>Wheelchair Friendly</option>
              </select>
            </div>
            <div>
              <label className="ec-label">Preferred Outing Timing</label>
              <select
                value={form.preferredTiming}
                onChange={(e) => setForm({ ...form, preferredTiming: e.target.value })}
                className="ec-input"
              >
                <option>Morning (7:00 AM - 11:00 AM)</option>
                <option>Afternoon (3:00 PM - 6:00 PM)</option>
                <option>Evening (5:00 PM - 7:30 PM)</option>
              </select>
            </div>
          </div>
        )}

        {activeTab === 'emergency' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="ec-label">Primary Emergency Contact Name & Relation</label>
              <input
                type="text"
                value={form.emergencyContactName}
                onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Emergency Contact Phone</label>
              <input
                type="text"
                value={form.emergencyContactPhone}
                onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                className="ec-input"
              />
            </div>
          </div>
        )}

        {activeTab === 'consent' && (
          <div className="space-y-4">
            <p className="text-base text-ink-muted">
              You are always in control of what information is shared and with whom:
            </p>
            {[
              {
                key: 'shareMedicalWithCaretaker',
                title: 'Share essential health & allergy notes with assigned Caretaker during an active outing',
              },
              {
                key: 'shareMedStatusWithFamily',
                title: 'Allow linked Family Member to view medication reminder status (Taken / Missed)',
              },
              {
                key: 'shareLocationDuringTrip',
                title: 'Share pickup/drop-off status and simulated SOS location during active trips',
              },
              {
                key: 'familyCanBook',
                title: 'Allow linked Family Member to explore and book activities on my behalf',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(form.consent?.[item.key])}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      consent: { ...form.consent, [item.key]: e.target.checked },
                    })
                  }
                  className="mt-1 w-5 h-5 accent-primary"
                />
                <span className="text-base font-medium text-ink">{item.title}</span>
              </label>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-[#E8EFEA] flex justify-end">
          <button type="submit" className="ec-btn-primary">
            <Save className="w-5 h-5" /> Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
}
