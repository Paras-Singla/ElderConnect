import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Phone, Award, MessageSquare, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function FamilyCaretaker() {
  const { caretakers } = useApp();
  const approvedCaretakers = caretakers.filter((c) => c.verificationStatus === 'Approved');

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Verified Caretaker Information</h2>
        <p className="text-sm text-ink-muted">
          View NGO-verified credentials, First-Aid certifications, and contact information for caretakers assigned to your family’s outings.
        </p>
      </div>

      {approvedCaretakers.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-3">
          <ShieldCheck className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-bold text-lg text-ink">No Verified Caretakers Available</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            All registered caretakers undergo rigorous police background checks and First-Aid certification before appearing in the active directory.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {approvedCaretakers.map((ct) => {
            const initials = (ct.name || 'C')
              .split(' ')
              .filter(Boolean)
              .map((x) => x[0])
              .join('') || 'C';

            return (
              <div key={ct.id} className="ec-card p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-primary text-white font-bold text-lg flex items-center justify-center">
                      {initials}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-ink">{ct.name}</h3>
                      <p className="text-xs text-ink-muted">
                        Staff ID: {ct.staffId} • {ct.experienceYears} yrs experience
                      </p>
                      <p className="text-xs font-semibold text-primary flex items-center gap-1 mt-0.5">
                        <Star className="w-3.5 h-3.5 fill-accent text-accent" /> {ct.rating} ({ct.completedTrips} supervised trips)
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={ct.verificationStatus} />
                </div>

            <div className="flex flex-wrap gap-1.5">
              {ct.badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> {badge}
                </span>
              ))}
            </div>

            <div className="rounded-xl bg-[#F7F9F6] p-4 text-xs space-y-1.5">
              <p><strong>Qualifications:</strong> {ct.qualifications}</p>
              <p><strong>First-Aid Certification:</strong> {ct.firstAidCert}</p>
              <p><strong>Languages:</strong> {ct.languages.join(', ')}</p>
              <p className="flex items-center gap-1.5 pt-1 font-bold text-ink">
                <Phone className="w-3.5 h-3.5 text-primary" /> {ct.phone}
              </p>
            </div>

            <Link to="/family/messages" className="ec-btn-primary w-full text-sm py-2.5">
              <MessageSquare className="w-4 h-4" /> Message Caretaker
            </Link>
          </div>
        );
      })}
    </div>
  )}
</div>
);
}
