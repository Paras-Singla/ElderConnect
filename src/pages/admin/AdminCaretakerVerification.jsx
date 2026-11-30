import React from 'react';
import { ShieldCheck, CheckCircle2, XCircle, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function AdminCaretakerVerification() {
  const { caretakers, reviewCaretaker } = useApp();

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Caretaker Verification Queue</h2>
        <p className="text-sm text-ink-muted">
          Review submitted government ID (masked), First-Aid certificates, and experience before issuing verified caretaker badges.
        </p>
      </div>

      <div className="space-y-4">
        {caretakers.map((ct) => (
          <div key={ct.id} className="ec-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-bold text-xl text-ink">{ct.name}</h3>
                  <StatusBadge status={ct.verificationStatus} />
                </div>
                <p className="text-sm text-ink-muted mt-0.5">
                  Staff ID: {ct.staffId} • {ct.experienceYears} yrs experience • {ct.neighborhood}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {ct.verificationStatus !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => reviewCaretaker(ct.id, true)}
                    className="ec-btn-primary text-sm py-2 px-4"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve & Issue Badges
                  </button>
                )}
                {ct.verificationStatus !== 'Rejected' && (
                  <button
                    type="button"
                    onClick={() => reviewCaretaker(ct.id, false)}
                    className="ec-btn-secondary text-sm py-2 px-4 text-danger border-danger/40 hover:bg-danger-light"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-[#F7F9F6] p-4 rounded-2xl">
              <div><strong>Qualifications:</strong> {ct.qualifications}</div>
              <div><strong>First-Aid Cert:</strong> {ct.firstAidCert}</div>
              <div><strong>Elder-Care Training:</strong> {ct.elderCareTraining}</div>
              <div><strong>Background Check:</strong> {ct.backgroundStatus}</div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-ink-muted">Submitted Documents:</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {ct.documents.map((doc) => (
                  <div key={doc.name} className="p-3 rounded-xl border border-[#E3EBE6] flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <FileText className="w-4 h-4 text-primary shrink-0" /> {doc.name}
                    </span>
                    <StatusBadge status={doc.status} />
                  </div>
                ))}
              </div>
            </div>

            {ct.badges?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {ct.badges.map((b) => (
                  <span key={b} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
                    <ShieldCheck className="w-3.5 h-3.5" /> {b}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
