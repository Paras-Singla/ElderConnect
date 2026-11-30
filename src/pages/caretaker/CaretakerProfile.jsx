import React from 'react';
import { ShieldCheck, Award, FileCheck, Star, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function CaretakerProfile() {
  const { currentUser, currentProfile, caretakers } = useApp();

  const caretaker =
    currentProfile ||
    caretakers.find((c) => c.userId === currentUser?.id || c._id === currentUser?.id || c.id === currentUser?.id) || {
      name: currentUser?.name || 'Caretaker Professional',
      staffId: 'EC-STF-NEW',
      verificationStatus: currentUser?.verificationStatus || 'Pending',
      experienceYears: 0,
      qualifications: 'Elder Care Professional',
      badges: [],
      documents: [],
      phone: currentUser?.phone || '',
      email: currentUser?.email || '',
      neighborhood: currentUser?.neighborhood || 'Model Town',
      backgroundStatus: 'Under Admin Review',
    };

  const name = currentUser?.name || caretaker?.name || 'Caretaker';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="ec-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary text-white font-bold text-2xl flex items-center justify-center">
            {initials || 'CT'}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading font-bold text-2xl text-ink">{name}</h2>
              <StatusBadge status={caretaker.verificationStatus || 'Pending'} />
            </div>
            <p className="text-sm text-ink-muted">
              Staff ID: {caretaker.staffId || 'EC-STF-NEW'} • {caretaker.experienceYears || 0} years experience •{' '}
              <span className="inline-flex items-center gap-1 font-semibold text-primary">
                <Star className="w-4 h-4 fill-accent text-accent" /> {caretaker.rating ? `${caretaker.rating} Rating` : 'New Caregiver'}
              </span>
            </p>
          </div>
        </div>
      </div>

      {caretaker.verificationStatus === 'Pending' && (
        <div className="rounded-2xl bg-[#FFF9EC] border-2 border-accent/60 p-4 sm:p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-accent-dark shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-ink">Background Verification Under Review</p>
            <p className="text-xs text-ink-muted mt-0.5">
              The NGO Administration is reviewing your certifications and identity verification. Once confirmed, your official Staff Badge and verified rating will appear here.
            </p>
          </div>
        </div>
      )}

      {/* Verified Badges */}
      <div className="ec-card p-6 space-y-4">
        <h3 className="font-bold text-lg text-ink flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" /> NGO Verification Badges
        </h3>
        {caretaker.badges && caretaker.badges.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {caretaker.badges.map((b) => (
              <div key={b} className="rounded-xl bg-primary-50 border border-primary/20 p-3.5 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                <span className="font-bold text-sm text-primary-dark">{b}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] text-xs text-ink-muted">
            Official verified badges (e.g. First-Aid Certified, Geriatric Care Trained) will be awarded upon completion of admin verification.
          </div>
        )}
      </div>

      {/* Credentials */}
      <div className="ec-card p-6 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
        <div>
          <p className="text-ink-muted text-xs uppercase font-bold">Qualifications</p>
          <p className="font-semibold text-ink mt-1">{caretaker.qualifications || 'Elder Care Professional'}</p>
        </div>
        <div>
          <p className="text-ink-muted text-xs uppercase font-bold">First-Aid Certification</p>
          <p className="font-semibold text-ink mt-1">{caretaker.firstAidCert || 'Submitted for Verification'}</p>
        </div>
        <div>
          <p className="text-ink-muted text-xs uppercase font-bold">Elder-Care Training</p>
          <p className="font-semibold text-ink mt-1">{caretaker.elderCareTraining || 'Geriatric Care Trained'}</p>
        </div>
        <div>
          <p className="text-ink-muted text-xs uppercase font-bold">Background Verification</p>
          <p className="font-semibold text-primary mt-1">{caretaker.backgroundStatus || (caretaker.verificationStatus === 'Approved' ? 'Verified & Clear' : 'Under Review')}</p>
        </div>
      </div>

      {/* Submitted Documents */}
      <div className="ec-card p-6 space-y-3">
        <h3 className="font-bold text-lg text-ink flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-primary" /> Submitted Verification Documents
        </h3>
        <div className="space-y-2">
          {(caretaker.documents && caretaker.documents.length > 0
            ? caretaker.documents
            : [
                { name: 'Government ID Document (Masked)', status: caretaker.verificationStatus || 'Submitted' },
                { name: 'First Aid / Caregiver Certificate', status: caretaker.verificationStatus || 'Submitted' },
              ]
          ).map((doc) => (
            <div key={doc.name} className="p-3.5 rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] flex items-center justify-between text-sm">
              <span className="font-medium text-ink">{doc.name}</span>
              <StatusBadge status={doc.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
