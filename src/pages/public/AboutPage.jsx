import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, HeartHandshake, Award, Lock, CheckCircle2 } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="max-w-3xl space-y-4">
        <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
          About ElderConnect NGO Platform
        </span>
        <h1 className="font-heading font-bold text-3xl sm:text-5xl text-ink leading-tight">
          Restoring Joyful Community Life for Senior Citizens
        </h1>
        <p className="text-lg text-ink-muted leading-relaxed">
          Many older adults experience social isolation simply because coordinating safe outings—compatible peers, verified caretakers, accessible transport, and medication timing—is difficult for families to arrange alone. ElderConnect unifies all of it in one compassionate platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: HeartHandshake,
            title: 'Our Mission',
            desc: 'Empower senior citizens to enjoy temples, parks, arts, and cultural events safely in small peer groups.',
          },
          {
            icon: ShieldCheck,
            title: 'Verified Care',
            desc: 'Every caretaker undergoes NGO staff vetting, police background checks, and certified First-Aid validation.',
          },
          {
            icon: Lock,
            title: 'Consent & Privacy',
            desc: 'Health notes, medication adherence, and live trip locations are shared strictly under the senior’s consent.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="ec-card p-7">
              <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-ink mb-2">{card.title}</h3>
              <p className="text-sm text-ink-muted leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="ec-card p-8 bg-white">
        <h2 className="font-heading font-bold text-2xl text-ink mb-6">
          The Six Integrated Platform Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { code: 'M1', name: 'Profile & Verification', desc: 'Staged profiles, masked Aadhaar-based ID checks, and caretaker badge approvals.' },
            { code: 'M2', name: 'Activity Management', desc: 'NGO-published outings with accessibility tags, mobility filters, and seat tracking.' },
            { code: 'M3', name: 'Group & Peer Matching', desc: 'Private guest groups or public groups matched by 3–5 km distance, hobbies & timing.' },
            { code: 'M4', name: 'Payment & Booking', desc: 'Advance booking confirmation, integrated digital payment processing (UPI/Cards/Net Banking), and downloadable official receipts.' },
            { code: 'M5', name: 'Caretaker & Transport', desc: 'Multi-stop cab pickup order, driver acceptance, and member check-in/check-out.' },
            { code: 'M6', name: 'Chat, Alerts & SOS', desc: 'Group messaging with photos, medication reminders, family alerts, and SOS escalation.' },
          ].map((m) => (
            <div key={m.code} className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-5">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary text-white">
                {m.code}
              </span>
              <h4 className="font-bold text-ink mt-3 mb-1">{m.name}</h4>
              <p className="text-xs text-ink-muted leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-primary-50 border border-primary/20 p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h3 className="font-heading font-bold text-2xl text-ink">Built for Accessibility</h3>
          <p className="text-sm text-ink-muted">
            Seniors can turn on Large Text and High Contrast anytime from the top header, and every critical button is sized for effortless tapping.
          </p>
        </div>
        <Link to="/activities" className="ec-btn-primary">
          Browse Upcoming Activities →
        </Link>
      </div>
    </div>
  );
}
