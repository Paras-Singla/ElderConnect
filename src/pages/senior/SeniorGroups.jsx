import React, { useState } from 'react';
import {
  Users,
  Sparkles,
  UserPlus,
  MapPin,
  Accessibility,
  Clock,
  Heart,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, Modal } from '../../components/common/UI';
import { BookingFlowModal } from '../../components/modals/BookingFlowModal';

export function SeniorGroups() {
  const { groups, seniors, currentUser, currentProfile, caretakers } = useApp();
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
      neighborhood: 'Patiala Central',
      interests: [],
      mobilityLevel: 'Independent',
      preferredTiming: 'Morning (09:00 AM - 12:00 PM)',
    };

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);

  const myGroups = groups.filter((g) =>
    g.members.some(
      (m) =>
        m.seniorId === senior?.id ||
        m.seniorId === senior?._id ||
        m.seniorId === currentUser?.id
    )
  );
  const discoverPublicGroups = groups.filter(
    (g) =>
      g.type === 'Public' &&
      !g.members.some(
        (m) =>
          m.seniorId === senior?.id ||
          m.seniorId === senior?._id ||
          m.seniorId === currentUser?.id
      )
  );

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">My Outing Groups & Peer Matching</h2>
          <p className="text-base text-ink-muted">
            Form a private group with known friends or join a public group matched by distance (3–5 km), interests & mobility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="ec-btn-primary"
        >
          <UserPlus className="w-5 h-5" /> Create Private / Join Public Group
        </button>
      </div>

      {/* Matching Criteria Visual Card */}
      <div className="ec-card p-6 bg-[#EFF6F4] border-primary/20">
        <h3 className="font-bold text-lg text-ink mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" /> How Public Group Matching Works For You
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
          <div className="bg-white rounded-xl p-3.5 border border-[#DCE8E2]">
            <MapPin className="w-4 h-4 text-primary mb-1" />
            <p className="font-bold text-ink">Distance: 3–5 km</p>
            <p className="text-xs text-ink-muted">Near {senior?.neighborhood}</p>
          </div>
          <div className="bg-white rounded-xl p-3.5 border border-[#DCE8E2]">
            <Heart className="w-4 h-4 text-primary mb-1" />
            <p className="font-bold text-ink">Common Interests</p>
            <p className="text-xs text-ink-muted">{senior?.interests?.slice(0, 2).join(', ')}</p>
          </div>
          <div className="bg-white rounded-xl p-3.5 border border-[#DCE8E2]">
            <Accessibility className="w-4 h-4 text-primary mb-1" />
            <p className="font-bold text-ink">Mobility Match</p>
            <p className="text-xs text-ink-muted">{senior?.mobilityLevel}</p>
          </div>
          <div className="bg-white rounded-xl p-3.5 border border-[#DCE8E2]">
            <Clock className="w-4 h-4 text-primary mb-1" />
            <p className="font-bold text-ink">Preferred Timing</p>
            <p className="text-xs text-ink-muted">{senior?.preferredTiming?.split('(')[0]}</p>
          </div>
          <div className="bg-white rounded-xl p-3.5 border border-[#DCE8E2]">
            <Users className="w-4 h-4 text-primary mb-1" />
            <p className="font-bold text-ink">Group Size: 4–6</p>
            <p className="text-xs text-ink-muted">Small & comfortable</p>
          </div>
        </div>
      </div>

      {/* My Groups */}
      <div className="space-y-4">
        <h3 className="font-heading font-bold text-xl text-ink">Your Groups ({myGroups.length})</h3>
        {myGroups.length === 0 ? (
          <div className="ec-card p-10 text-center space-y-3">
            <Users className="w-12 h-12 text-ink-muted/40 mx-auto" />
            <h4 className="font-bold text-lg text-ink">You haven't joined any outing groups yet</h4>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              Connect with nearby seniors by creating a private outing circle with friends or joining an open peer group matched to your neighborhood and interests.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {myGroups.map((grp) => {
              const caretaker = caretakers.find((c) => c.id === grp.caretakerId);
              return (
                <div key={grp.id} className="ec-card p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-50 text-primary">
                          {grp.type} Group
                        </span>
                        <StatusBadge status={grp.status} />
                      </div>
                      <h4 className="font-bold text-xl text-ink mt-2">{grp.name}</h4>
                      <p className="text-sm text-ink-muted">{grp.activityTitle}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-ink-muted">Match Score</span>
                      <p className="font-bold text-xl text-primary">{grp.matchingCriteria.matchScore}%</p>
                    </div>
                  </div>

                  {/* Matching Pills */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-[#F7F9F6] border border-[#E3EBE6]">
                      Distance: {grp.matchingCriteria.distanceRange}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#F7F9F6] border border-[#E3EBE6]">
                      Mobility: {grp.matchingCriteria.mobilityCompatibility}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#F7F9F6] border border-[#E3EBE6]">
                      Size: {grp.members.length}/{grp.preferredSize}
                    </span>
                  </div>

                  {/* Members */}
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-ink">Matched Members:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {grp.members.map((m) => (
                        <div
                          key={m.seniorId}
                          className="p-2.5 rounded-xl bg-[#FAFDFB] border border-[#E8EFEA] flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-bold text-ink">{m.name}</p>
                            <p className="text-ink-muted">{m.neighborhood} • {m.mobility}</p>
                          </div>
                          {m.paid && <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E8EFEA] flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-ink-muted">
                      Caretaker: <strong className="text-ink">{caretaker?.name || 'Assigning soon'}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedGroup(grp)}
                      className="ec-btn-secondary py-2 px-4 text-sm"
                    >
                      Group Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Other Forming Public Groups */}
      {discoverPublicGroups.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-heading font-bold text-xl text-ink">Other Forming Public Groups Nearby</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {discoverPublicGroups.map((grp) => (
              <div key={grp.id} className="ec-card p-5 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-lg text-ink">{grp.name}</h4>
                  <p className="text-sm text-ink-muted">{grp.activityTitle}</p>
                  <p className="text-xs text-primary font-semibold mt-1">
                    {grp.members.length}/{grp.preferredSize} members • {grp.matchingCriteria.distanceRange}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="ec-btn-primary py-2.5 px-4 text-sm"
                >
                  Join Group
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Group Detail Modal */}
      <Modal
        open={Boolean(selectedGroup)}
        onClose={() => setSelectedGroup(null)}
        title={selectedGroup?.name || 'Group Details'}
      >
        {selectedGroup && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink-muted">{selectedGroup.activityTitle}</span>
              <StatusBadge status={selectedGroup.status} />
            </div>
            <div className="rounded-xl bg-[#F7F9F6] p-4 space-y-1.5">
              <p><strong>Matching Distance:</strong> {selectedGroup.matchingCriteria.distanceRange}</p>
              <p><strong>Interests:</strong> {selectedGroup.matchingCriteria.commonInterests.join(', ')}</p>
              <p><strong>Timing:</strong> {selectedGroup.matchingCriteria.preferredTiming}</p>
              <p><strong>Mobility Support:</strong> {selectedGroup.matchingCriteria.mobilityCompatibility}</p>
            </div>
            <p className="font-bold text-ink">Members ({selectedGroup.members.length}):</p>
            <ul className="space-y-2">
              {selectedGroup.members.map((m) => (
                <li key={m.seniorId} className="p-3 rounded-xl border border-[#E3EBE6] flex justify-between">
                  <span className="font-semibold">{m.name}</span>
                  <span className="text-ink-muted">{m.neighborhood} ({m.mobility})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>

      <BookingFlowModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        senior={senior}
      />
    </div>
  );
}
