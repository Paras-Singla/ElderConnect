import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserCheck, Users, Heart, Car, ShieldCheck, CheckCircle2 } from 'lucide-react';

const ROLE_FLOWS = {
  senior: {
    title: 'Senior Citizen Experience',
    icon: Heart,
    steps: [
      'Register with mobile OTP and complete staged profile (Basic, Health, Mobility, Interests, Consent).',
      'Explore nearby outings filtered by location, mobility needs, price, and date.',
      'Join a matched public group (4–6 seniors within 3–5 km) or create a private group with friends.',
      'Pay advance online, receive doorstep pickup, take timed medication reminders, and enjoy the outing!',
    ],
  },
  family: {
    title: 'Family Member Experience',
    icon: Users,
    steps: [
      'Create or link a senior citizen profile after recording the senior’s consent.',
      'Discover and book safe outings on behalf of parents or elderly relatives.',
      'Track live pickup, venue arrival, and safe drop-off updates in real time.',
      'Chat with the assigned NGO caretaker and check medication status (with consent).',
    ],
  },
  caretaker: {
    title: 'NGO Caretaker Experience',
    icon: ShieldCheck,
    steps: [
      'Submit identity, experience, and First-Aid certification for Admin verification.',
      'View assigned confirmed groups, pickup addresses, and consent-approved health notes.',
      'Book multi-stop accessible transport and check each senior in/out with timestamps.',
      'Monitor medication alerts, share outing photos in group chat, and respond to SOS alerts.',
    ],
  },
  driver: {
    title: 'Driver Experience',
    icon: Car,
    steps: [
      'Receive trip requests with exact pickup order, passenger count, and accessibility notes.',
      'Accept or decline trips cleanly from a mobile-friendly screen.',
      'Follow the visual multi-stop route map from first pickup to activity venue.',
      'Update trip status step-by-step from On the way to Trip completed.',
    ],
  },
  admin: {
    title: 'NGO Administrator Experience',
    icon: UserCheck,
    steps: [
      'Publish, edit, and manage safe activities with seat capacities and accessibility tags.',
      'Verify caretaker credentials and issue visible First-Aid & Background Checked badges.',
      'Monitor public/private groups, assign caretakers, and oversee payments & refunds.',
      'Track platform analytics and respond to any active SOS emergency escalations.',
    ],
  },
};

export function HowItWorksPage() {
  const [activeRole, setActiveRole] = useState('senior');
  const flow = ROLE_FLOWS[activeRole];
  const Icon = flow.icon;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
          Role-by-Role Walkthrough
        </span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl text-ink">
          How ElderConnect Connects All 5 Roles
        </h1>
        <p className="text-ink-muted">
          Select a role below to see how everyone collaborates for a safe, joyful outing.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5">
        {Object.entries(ROLE_FLOWS).map(([key, val]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveRole(key)}
            className={`px-5 py-3 rounded-xl font-bold text-sm transition-all ${
              activeRole === key
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white border border-[#CBD8D1] text-ink hover:bg-primary-50'
            }`}
          >
            {val.title.replace(' Experience', '')}
          </button>
        ))}
      </div>

      <div className="ec-card p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary flex items-center justify-center">
            <Icon className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-2xl text-ink">{flow.title}</h2>
            <p className="text-sm text-ink-muted">Step-by-step workflow inside ElderConnect</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {flow.steps.map((step, idx) => (
            <div key={idx} className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-5 flex items-start gap-3.5">
              <span className="w-8 h-8 rounded-full bg-primary text-white font-bold text-sm flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <p className="text-sm text-ink leading-relaxed">{step}</p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E8EFEA] flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-primary font-semibold">
            <CheckCircle2 className="w-5 h-5" /> Ready to try this role right now?
          </div>
          <Link to="/login" className="ec-btn-primary text-sm">
            Try {flow.title.replace(' Experience', '')} Demo →
          </Link>
        </div>
      </div>
    </div>
  );
}
