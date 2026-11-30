import React from 'react';
import { Users, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function AdminGroups() {
  const { groups, caretakers, assignCaretakerToGroup } = useApp();
  const approvedCaretakers = caretakers.filter((c) => c.verificationStatus === 'Approved');

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Group Formation & Caretaker Assignment</h2>
        <p className="text-sm text-ink-muted">
          Monitor public peer-matched groups and private groups, inspect member lists, and assign verified caretakers.
        </p>
      </div>

      <div className="space-y-4">
        {groups.map((grp) => (
          <div key={grp.id} className="ec-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-50 text-primary">
                    {grp.type} Group
                  </span>
                  <StatusBadge status={grp.status} />
                </div>
                <h3 className="font-bold text-xl text-ink mt-1.5">{grp.name}</h3>
                <p className="text-sm text-ink-muted">
                  {grp.activityTitle} • {grp.members.length}/{grp.preferredSize} members •{' '}
                  {grp.matchingCriteria.distanceRange}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                <select
                  value={grp.caretakerId || ''}
                  onChange={(e) => assignCaretakerToGroup(grp.id, e.target.value)}
                  className="ec-input py-2 text-sm w-auto"
                  aria-label="Assign caretaker"
                >
                  <option value="">Assign Caretaker...</option>
                  {approvedCaretakers.map((ct) => (
                    <option key={ct.id} value={ct.id}>
                      {ct.name} ({ct.staffId})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {grp.members.map((m) => (
                <span
                  key={m.seniorId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] text-xs font-semibold text-ink"
                >
                  <Users className="w-3.5 h-3.5 text-primary" /> {m.name} ({m.neighborhood})
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
