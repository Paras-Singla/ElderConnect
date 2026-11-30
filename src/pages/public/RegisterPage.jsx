import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  AlertCircle,
  Heart,
  Users,
  Car,
  CheckCircle2,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const PUBLIC_ROLES = [
  {
    id: 'senior',
    label: 'Senior Citizen',
    icon: Heart,
    desc: 'Discover supervised outings, join peer groups, and stay active safely.',
  },
  {
    id: 'family',
    label: 'Family Member',
    icon: Users,
    desc: 'Monitor linked seniors, book supervised outings, and track live trips.',
  },
  {
    id: 'caretaker',
    label: 'NGO Caretaker',
    icon: ShieldCheck,
    desc: 'Supervise group outings, record check-ins, and assist seniors.',
  },
  {
    id: 'driver',
    label: 'Accessible Driver',
    icon: Car,
    desc: 'Provide verified door-to-door transport with accessibility support.',
  },
];

export function RegisterPage() {
  const { registerUser } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState('senior');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    neighborhood: 'Model Town',
    govId: '',
    consentAccepted: false,
    // Senior-specific
    age: '',
    gender: 'Female',
    mobilityLevel: 'Independent',
    address: '',
    medicalConditions: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    // Family-specific
    relationship: 'Son / Daughter',
    // Caretaker-specific
    experienceYears: '',
    qualifications: '',
    firstAidCert: '',
    elderCareTraining: '',
    // Driver-specific
    licenceNumber: '',
    vehicleModel: '',
    vehicleNumber: '',
    wheelchairRamp: false,
    seatCapacity: '4',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Please enter your full legal name.');
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.consentAccepted) {
      setError('Please accept the Terms of Service & Privacy Policy to proceed.');
      return;
    }

    if (role === 'senior' && !form.age) {
      setError('Please provide the senior citizen’s age.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerUser({ ...form, role });
      if (!res.ok) {
        setError(res.error || 'Registration failed. Please check your information and try again.');
        setLoading(false);
        return;
      }
      navigate(`/${res.user.role}`);
    } catch (err) {
      setError('Network or server error during registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="ec-card p-6 sm:p-9 space-y-6 shadow-md border border-[#E3EBE6]">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
            Genuine Account Registration
          </span>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-ink mt-2">
            Create Your ElderConnect Account
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Register your unique profile to connect with community activities, caretakers, and verified transport.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-danger-light border border-danger/30 p-3.5 flex items-start gap-2.5 text-sm text-danger-dark">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Role Selection */}
        <div>
          <label className="ec-label">Select Your Account Type *</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PUBLIC_ROLES.map((r) => {
              const Icon = r.icon;
              const isSelected = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleChange(r.id)}
                  className={`text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'border-primary bg-primary-50/50 text-primary shadow-xs'
                      : 'border-[#E3EBE6] bg-white text-ink hover:border-secondary'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-primary text-white' : 'bg-[#EFF4F1] text-primary'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-ink">{r.label}</p>
                    <p className="text-xs text-ink-muted line-clamp-2 mt-0.5">{r.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Common Account Fields */}
          <div className="space-y-4">
            <h3 className="font-bold text-base text-ink border-b border-[#E8EFEA] pb-2">
              1. Basic Account Credentials
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="ec-label" htmlFor="reg-name">Full Legal Name *</label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="ec-input"
                  placeholder="e.g. Ramesh Kumar"
                />
              </div>

              <div>
                <label className="ec-label" htmlFor="reg-email">Email Address *</label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="ec-input"
                  placeholder="e.g. ramesh@example.com"
                />
              </div>

              <div>
                <label className="ec-label" htmlFor="reg-phone">10-Digit Mobile Number *</label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  className="ec-input"
                  placeholder="9814012345"
                />
              </div>

              <div>
                <label className="ec-label" htmlFor="reg-neighborhood">Neighborhood / Locality</label>
                <select
                  id="reg-neighborhood"
                  value={form.neighborhood}
                  onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                  className="ec-input"
                >
                  <option>Model Town</option>
                  <option>Baradari Gardens</option>
                  <option>Leela Bhawan</option>
                  <option>Urban Estate Phase 1</option>
                  <option>Urban Estate Phase 2</option>
                  <option>Civil Lines</option>
                  <option>Tripuri</option>
                  <option>Chhoti Baradari</option>
                </select>
              </div>

              <div>
                <label className="ec-label" htmlFor="reg-password">Password (min 6 characters) *</label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="ec-input"
                  placeholder="Create a strong password"
                />
              </div>

              <div>
                <label className="ec-label" htmlFor="reg-confirm">Confirm Password *</label>
                <input
                  id="reg-confirm"
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="ec-input"
                  placeholder="Repeat your password"
                />
              </div>
            </div>
          </div>

          {/* Role-Specific Fields */}
          {role === 'senior' && (
            <div className="space-y-4 pt-2">
              <h3 className="font-bold text-base text-ink border-b border-[#E8EFEA] pb-2">
                2. Senior Citizen Profile Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="ec-label">Age *</label>
                  <input
                    type="number"
                    required
                    min={50}
                    max={110}
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. 71"
                  />
                </div>
                <div>
                  <label className="ec-label">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="ec-input"
                  >
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                    <option>Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label className="ec-label">Mobility Level</label>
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
                <div className="sm:col-span-3">
                  <label className="ec-label">Home Pickup Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. #42-B, Rose Avenue, Patiala"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="ec-label">Medical Conditions / Allergies (Optional, shared with caretakers upon consent)</label>
                  <input
                    type="text"
                    value={form.medicalConditions}
                    onChange={(e) => setForm({ ...form, medicalConditions: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. Mild Hypertension, Penicillin Allergy"
                  />
                </div>
                <div>
                  <label className="ec-label">Emergency Contact Name</label>
                  <input
                    type="text"
                    value={form.emergencyContactName}
                    onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. Priya Sharma"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="ec-label">Emergency Contact Phone</label>
                  <input
                    type="tel"
                    value={form.emergencyContactPhone}
                    onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. 9876543211"
                  />
                </div>
              </div>
            </div>
          )}

          {role === 'family' && (
            <div className="space-y-4 pt-2">
              <h3 className="font-bold text-base text-ink border-b border-[#E8EFEA] pb-2">
                2. Family Guardian Relationship
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="ec-label">Relationship to Senior</label>
                  <select
                    value={form.relationship}
                    onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                    className="ec-input"
                  >
                    <option>Son / Daughter</option>
                    <option>Spouse</option>
                    <option>Grandchild</option>
                    <option>Sibling</option>
                    <option>Legal Guardian</option>
                  </select>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-primary-50 border border-primary/20 text-xs text-primary-dark">
                <strong>Note on Senior Linking:</strong> For privacy protection, you will be able to link your parent or relative’s profile from your dashboard using their mobile number once your account is active.
              </div>
            </div>
          )}

          {role === 'caretaker' && (
            <div className="space-y-4 pt-2">
              <h3 className="font-bold text-base text-ink border-b border-[#E8EFEA] pb-2">
                2. Caretaker Professional Qualifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="ec-label">Years of Experience in Elder Care</label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. 3"
                  />
                </div>
                <div>
                  <label className="ec-label">Qualifications / Degrees</label>
                  <input
                    type="text"
                    value={form.qualifications}
                    onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. B.Sc. Nursing / Certified Caregiver"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="ec-label">First-Aid / CPR Certifications</label>
                  <input
                    type="text"
                    value={form.firstAidCert}
                    onChange={(e) => setForm({ ...form, firstAidCert: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. Red Cross First-Aid Certified (2025)"
                  />
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#FFF9EC] border border-accent/40 text-xs text-ink">
                <strong>Verification Notice:</strong> New caretaker accounts are registered with <strong>Pending Verification</strong> status. An NGO administrator will verify your background and certificates before assigning supervised groups.
              </div>
            </div>
          )}

          {role === 'driver' && (
            <div className="space-y-4 pt-2">
              <h3 className="font-bold text-base text-ink border-b border-[#E8EFEA] pb-2">
                2. Driver & Vehicle Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="ec-label">Driving Licence Number</label>
                  <input
                    type="text"
                    value={form.licenceNumber}
                    onChange={(e) => setForm({ ...form, licenceNumber: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. PB-11-2022-0045123"
                  />
                </div>
                <div>
                  <label className="ec-label">Vehicle Model & Make</label>
                  <input
                    type="text"
                    value={form.vehicleModel}
                    onChange={(e) => setForm({ ...form, vehicleModel: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. Toyota Innova / Maruti Ertiga"
                  />
                </div>
                <div>
                  <label className="ec-label">Vehicle Registration Number</label>
                  <input
                    type="text"
                    value={form.vehicleNumber}
                    onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                    className="ec-input"
                    placeholder="e.g. PB-11-EC-9001"
                  />
                </div>
                <div>
                  <label className="ec-label">Seating Capacity</label>
                  <select
                    value={form.seatCapacity}
                    onChange={(e) => setForm({ ...form, seatCapacity: e.target.value })}
                    className="ec-input"
                  >
                    <option value="4">4 Passengers</option>
                    <option value="6">6 Passengers</option>
                    <option value="7">7 Passengers</option>
                    <option value="12">12-Seater Tempo Traveller</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2.5 text-sm cursor-pointer p-3 rounded-xl bg-[#F7F9F6] border border-[#E3EBE6]">
                    <input
                      type="checkbox"
                      checked={form.wheelchairRamp}
                      onChange={(e) => setForm({ ...form, wheelchairRamp: e.target.checked })}
                      className="w-4 h-4 accent-primary"
                    />
                    <span>Vehicle has a low-entry step or wheelchair ramp accessibility</span>
                  </label>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#FFF9EC] border border-accent/40 text-xs text-ink">
                <strong>Verification Notice:</strong> Driver accounts require document and commercial permit verification by the NGO administrator before trip dispatches are assigned.
              </div>
            </div>
          )}

          {/* Consent Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-3 text-xs sm:text-sm text-ink cursor-pointer p-3.5 rounded-xl bg-[#F7F9F6] border border-[#E3EBE6]">
              <input
                type="checkbox"
                required
                checked={form.consentAccepted}
                onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
                className="mt-0.5 w-4 h-4 accent-primary"
              />
              <span>
                I agree to the <strong>Terms of Service</strong> and <strong>Privacy Policy</strong>. I understand that ElderConnect enforces verified healthcare standards and DPDP Act compliance.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ec-btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Registering Account...
              </span>
            ) : (
              <>
                Complete Registration <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-ink-muted pt-2 border-t border-[#E8EFEA]">
          Already have an ElderConnect account?{' '}
          <Link to="/login" className="font-bold text-primary hover:underline">
            Sign In Here →
          </Link>
        </p>
      </div>
    </div>
  );
}
