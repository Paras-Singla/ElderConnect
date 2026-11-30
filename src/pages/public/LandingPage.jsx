import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Users,
  Car,
  Heart,
  Pill,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Star,
  Sparkles,
  PhoneCall,
  Accessibility,
} from 'lucide-react';
import { HeroCommunityIllustration } from '../../utils/illustrations';
import { useApp } from '../../context/AppContext';
import { ActivityCard } from '../../components/cards/ActivityCard';
import { Modal } from '../../components/common/UI';

export function LandingPage() {
  const { activities, currentUser, demoLoginByRole } = useApp();
  const navigate = useNavigate();
  const [selectedActivity, setSelectedActivity] = useState(null);

  const popularActivities = activities.filter((a) => a.status === 'Published').slice(0, 6);

  const handleQuickDemo = (role) => {
    demoLoginByRole(role);
    navigate(`/${role}`);
  };

  return (
    <div className="overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-10 pb-16 lg:pt-16 lg:pb-24 bg-gradient-to-b from-[#EFF6F4] to-[#F7F9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-primary/20 text-primary text-sm font-bold shadow-xs">
              <ShieldCheck className="w-4 h-4 text-accent-dark" />
              NGO-Supervised Senior Engagement & Mobility
            </span>

            <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-[54px] text-ink leading-[1.12] tracking-tight">
              Life Is Better When We{' '}
              <span className="text-primary">Stay Connected.</span>
            </h1>

            <p className="text-lg text-ink-muted leading-relaxed max-w-xl">
              Discover meaningful experiences, make new friendships and enjoy every outing with trusted care and companionship. Safe, door-to-door group activities supervised by certified NGO caretakers.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/activities" className="ec-btn-primary px-7 py-4 text-base shadow-md">
                Explore Activities <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to={currentUser ? `/${currentUser.role}` : '/register'}
                className="ec-btn-secondary px-7 py-4 text-base"
              >
                {currentUser ? 'Go to My Dashboard' : 'Join ElderConnect'}
              </Link>
            </div>

            {/* Trust Stats */}
            <div className="grid grid-cols-4 gap-3 pt-6 border-t border-[#D9E5DF]">
              <div>
                <p className="font-heading font-bold text-2xl text-primary">{activities.length || 13}+</p>
                <p className="text-xs text-ink-muted">Curated Outings</p>
              </div>
              <div>
                <p className="font-heading font-bold text-2xl text-primary">100%</p>
                <p className="text-xs text-ink-muted">Vetted Caretakers</p>
              </div>
              <div>
                <p className="font-heading font-bold text-2xl text-primary">4–6</p>
                <p className="text-xs text-ink-muted">Peer Group Size</p>
              </div>
              <div>
                <p className="font-heading font-bold text-2xl text-primary">24/7</p>
                <p className="text-xs text-ink-muted">SOS Safety Desk</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl overflow-hidden shadow-elevated border-4 border-white bg-white">
              <HeroCommunityIllustration />
            </div>
          </motion.div>
        </div>
      </section>

      {/* QUICK DEMO PORTALS BAR */}
      <section className="bg-white border-y border-[#E3EBE6] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-heading font-bold text-sm text-ink">
              Interactive Frontend Demo — Preview Any Role Dashboard Instantly:
            </p>
            <p className="text-xs text-ink-muted">
              Click a role to explore its full interactive portal with preloaded sample data.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { role: 'senior', label: 'Senior Citizen' },
              { role: 'family', label: 'Family Member' },
              { role: 'caretaker', label: 'NGO Caretaker' },
              { role: 'driver', label: 'Driver' },
              { role: 'admin', label: 'NGO Admin' },
            ].map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => handleQuickDemo(item.role)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-primary-50 text-primary border border-primary/20 hover:bg-primary hover:text-white transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 1. HOW ELDERCONNECT WORKS */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary-50 px-3 py-1 rounded-full">
            Simple 4-Step Experience
          </span>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink mt-3">
            How ElderConnect Works
          </h2>
          <p className="text-ink-muted mt-3">
            Designed so seniors can browse independently—or with family assistance—from discovery to safe drop-off home.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Create Verified Profile',
              desc: 'Add mobility preferences, interests, medication schedule & privacy consent settings.',
              icon: ShieldCheck,
            },
            {
              step: '02',
              title: 'Join a Compatible Group',
              desc: 'Form a private group with known friends or match with 4–6 peers within 3–5 km.',
              icon: Users,
            },
            {
              step: '03',
              title: 'Book & Doorstep Pickup',
              desc: 'Confirm with advance payment; a verified NGO caretaker & accessible cab pick you up.',
              icon: Car,
            },
            {
              step: '04',
              title: 'Enjoy With Live Peace of Mind',
              desc: 'Group chat, photo updates, medication reminders & SOS alert keep everyone connected.',
              icon: Heart,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="ec-card p-6 relative">
                <span className="font-heading font-bold text-4xl text-primary/10 absolute top-4 right-5">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-ink mb-2">{item.title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. POPULAR ACTIVITIES */}
      <section className="py-16 bg-white border-y border-[#E3EBE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary-50 px-3 py-1 rounded-full">
                Curated Senior Outings
              </span>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink mt-3">
                Popular Activities Nearby
              </h2>
            </div>
            <Link to="/activities" className="ec-btn-secondary text-sm">
              View All Activities <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularActivities.map((act) => (
              <ActivityCard
                key={act.id}
                activity={act}
                onViewDetails={(a) => setSelectedActivity(a)}
                onBook={() => navigate(currentUser ? `/${currentUser.role}` : '/login')}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE ELDERCONNECT */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink">
            Why Choose ElderConnect?
          </h2>
          <p className="text-ink-muted mt-3">
            Every feature is built around senior dignity, accessibility, and trustworthy care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Accessibility,
              title: 'Accessibility-First UI',
              desc: 'Large readable typography, high contrast option, simple buttons, and clear labels tailored for older adults.',
            },
            {
              icon: Sparkles,
              title: 'Smart Peer Matching',
              desc: 'Matches seniors within 3–5 km who share similar hobbies, walking pace, and preferred outing times.',
            },
            {
              icon: Pill,
              title: 'Built-In Medication Care',
              desc: 'Timely reminders for doses due during outings with one-tap confirmation and gentle caretaker backup.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="ec-card p-7">
                <div className="w-12 h-12 rounded-2xl bg-accent/20 text-ink flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold text-xl text-ink mb-2">{feat.title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. SAFETY & VERIFIED CARETAKERS + 5. FAMILY PEACE OF MIND */}
      <section className="py-16 bg-[#EFF6F4] border-y border-[#D9E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Safety & Verified Caretakers */}
          <div className="ec-card p-8 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary text-xs font-bold">
              <ShieldCheck className="w-4 h-4" /> Safety & Verified Caretakers
            </span>
            <h3 className="font-heading font-bold text-2xl sm:text-3xl text-ink">
              Every Outing Accompanied by Vetted NGO Staff
            </h3>
            <p className="text-ink-muted text-sm leading-relaxed">
              Before leading any group, ElderConnect caretakers pass a multi-step admin verification including identity checks, police background clearance, and certified First-Aid & CPR training.
            </p>
            <ul className="space-y-2.5 text-sm text-ink">
              {[
                'Masked Government ID verification (full ID numbers never stored)',
                'Red Cross / St. John First-Aid & Elder Care Training badges',
                'Multi-stop pickup & drop check-in timestamps by caretaker',
                'Instant SOS escalation panel alerting caretaker, family & admin',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Family Peace of Mind */}
          <div className="ec-card p-8 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDF6E7] text-[#946418] text-xs font-bold">
              <MessageSquare className="w-4 h-4" /> Family Peace of Mind
            </span>
            <h3 className="font-heading font-bold text-2xl sm:text-3xl text-ink">
              Stay Connected Without Taking Away Independence
            </h3>
            <p className="text-ink-muted text-sm leading-relaxed">
              Adult children and family guardians can help book activities, verify pickup and arrival updates, and view caretaker credentials — always respecting the senior’s consent settings.
            </p>
            <ul className="space-y-2.5 text-sm text-ink">
              {[
                'Consent-controlled profile & medication visibility',
                'Live pickup, venue arrival, and safe drop-off notifications',
                'Shared group chat with outing photos from the caretaker',
                'Transparent advance payments & downloadable receipts',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-accent-dark shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink">
            Loved by Seniors & Trusted by Families
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: 'Ramesh Gupta, 72',
              role: 'Senior Member • Model Town',
              quote:
                'The big buttons and simple layout made it easy for me to join a pottery workshop. I met three wonderful friends from my own neighborhood!',
            },
            {
              name: 'Priya Gupta',
              role: 'Daughter & Family Guardian',
              quote:
                'Getting pickup check-ins, photo updates in the group chat, and knowing a certified caretaker is right there with Dad gives our whole family peace of mind.',
            },
            {
              name: 'Gurpreet Kaur',
              role: 'Certified NGO Field Caretaker',
              quote:
                'Having the multi-stop pickup sequence, consent-approved safety notes, and medication reminders on one screen makes caring for groups effortless.',
            },
          ].map((t) => (
            <div key={t.name} className="ec-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-accent-dark mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-ink text-sm leading-relaxed italic">“{t.quote}”</p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#E8EFEA]">
                <p className="font-bold text-ink text-sm">{t.name}</p>
                <p className="text-xs text-ink-muted">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6.5 FAQ SECTION */}
      <section className="py-16 bg-[#F7F8F5] border-t border-[#E1E8E4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary-50 px-3 py-1 rounded-full">
              Frequently Asked Questions
            </span>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink mt-3">
              Everything You Need to Know
            </h2>
            <p className="text-ink-muted text-sm mt-2">
              Common questions about caretaker vetting, transport safety, family consent, and booking policies.
            </p>
          </div>

          <div className="space-y-3.5">
            {[
              {
                q: 'How are NGO caretakers vetted and assigned?',
                a: 'Every caretaker submits verified government credentials, passes an in-person background interview, and holds verified First-Aid and CPR certification. They are assigned based on group size, medical notes, and geographic proximity.',
              },
              {
                q: 'How does door-to-door accessible transport work?',
                a: 'Trips feature vetted drivers in vehicles equipped with wheelchair ramps and supportive seating. Drivers follow an optimized multi-stop sequence (typically within 3–5 km), while the caretaker checks in each senior at departure and return.',
              },
              {
                q: 'Can family members book activities and monitor outings?',
                a: 'Yes. Family accounts can link to multiple seniors with documented consent. They can book activities, make advance payments, view live departure and arrival timestamps, and message the caretaker directly.',
              },
              {
                q: 'What happens if a senior feels unwell during an outing?',
                a: 'One-tap Emergency SOS triggers instant alerts via WebSockets and SMS to the assigned caretaker, emergency contacts, and the NGO dispatch center with live GPS coordinates, medical history, and pre-authorized doctor contacts.',
              },
              {
                q: 'What is the refund and cancellation policy?',
                a: 'Bookings can be cancelled with 100% refund up to 24 hours prior to pickup, and 50% refund between 12–24 hours. Emergency medical cancellations receive full credit vouchers.',
              },
            ].map((faq, idx) => (
              <details
                key={idx}
                className="group ec-card p-5 open:bg-white transition-colors cursor-pointer"
              >
                <summary className="font-bold text-ink text-base flex justify-between items-center select-none list-none">
                  <span>{faq.q}</span>
                  <span className="text-primary group-open:rotate-180 transition-transform text-lg shrink-0 ml-2">
                    ▾
                  </span>
                </summary>
                <p className="text-ink-muted text-sm mt-3 pt-3 border-t border-[#E1E8E4]/50 leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-3xl bg-primary text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-elevated">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl">
              Ready to Join Your Next Safe Group Outing?
            </h2>
            <p className="text-white/85 text-base">
              Register as a Senior Citizen, Family Member, Caretaker, or Driver — or test any role instantly with our demo login.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/register" className="ec-btn-accent px-7 py-4 text-base">
              Join ElderConnect
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/40 px-6 py-4 font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <PhoneCall className="w-5 h-5" /> Talk to NGO Desk
            </Link>
          </div>
        </div>
      </section>

      {/* Activity Detail Modal */}
      <Modal
        open={Boolean(selectedActivity)}
        onClose={() => setSelectedActivity(null)}
        title={selectedActivity?.title || 'Activity Details'}
      >
        {selectedActivity && (
          <div className="space-y-4">
            <p className="text-ink-muted text-sm leading-relaxed">{selectedActivity.description}</p>
            <div className="grid grid-cols-2 gap-3 text-sm bg-[#F7F9F6] p-4 rounded-2xl">
              <div><strong>Date:</strong> {selectedActivity.date}</div>
              <div><strong>Time:</strong> {selectedActivity.time}</div>
              <div><strong>Duration:</strong> {selectedActivity.duration}</div>
              <div><strong>Price:</strong> ₹{selectedActivity.price}</div>
              <div className="col-span-2"><strong>Venue:</strong> {selectedActivity.venue}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedActivity.accessibilityTags?.map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary">
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="ec-btn-secondary text-sm"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedActivity(null);
                  navigate(currentUser ? `/${currentUser.role}` : '/login');
                }}
                className="ec-btn-primary text-sm"
              >
                Login to Book Activity →
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
