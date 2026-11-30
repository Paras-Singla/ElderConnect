import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ContactPage() {
  const { showToast } = useApp();
  const [form, setForm] = useState({ name: '', phone: '', email: '', role: 'Senior / Family Inquiry', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    setSubmitted(true);
    showToast('Your message has been received by the ElderConnect NGO Desk.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-6">
        <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
          NGO Help & Care Desk
        </span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl text-ink">
          We’re Here to Help You & Your Family
        </h1>
        <p className="text-ink-muted leading-relaxed">
          Have questions about senior registration, caretaker verification, group matching, or accessibility? Reach out to our community coordinators.
        </p>

        <div className="ec-card p-6 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-ink">Toll-Free Senior Helpline</p>
              <p className="text-ink-muted">+91 1800-120-ELDER (Daily 7 AM – 9 PM)</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-ink">Email Support</p>
              <p className="text-ink-muted">care@elderconnect.org</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-ink">NGO Community Centre</p>
              <p className="text-ink-muted">Sector 4 Community Centre, Model Town, Patiala, Punjab</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-ink">Office Hours</p>
              <p className="text-ink-muted">Monday – Sunday • 7:00 AM – 8:00 PM</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 ec-card p-8">
        {submitted ? (
          <div className="text-center py-12 space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary-50 text-primary flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-heading font-bold text-2xl text-ink">Thank You, {form.name}!</h2>
            <p className="text-ink-muted max-w-md mx-auto text-sm">
              Our NGO Care Coordinator will reach out to you shortly on {form.phone || form.email}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setForm({ name: '', phone: '', email: '', role: 'Senior / Family Inquiry', message: '' });
              }}
              className="ec-btn-secondary text-sm"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-heading font-bold text-2xl text-ink mb-2">Send Us a Message</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="ec-label">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="ec-input"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="ec-label">Mobile Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="ec-input"
                  placeholder="10-digit mobile number"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="ec-label">Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="ec-input"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="ec-label">Inquiry Category</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="ec-input"
                >
                  <option>Senior / Family Inquiry</option>
                  <option>Caretaker Volunteer Application</option>
                  <option>Driver Partnership</option>
                  <option>Accessibility Assistance</option>
                </select>
              </div>
            </div>
            <div>
              <label className="ec-label">Message *</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="ec-input"
                placeholder="How can our NGO team help you?"
              />
            </div>
            <button type="submit" className="ec-btn-primary w-full sm:w-auto">
              <Send className="w-4 h-4" /> Submit Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
