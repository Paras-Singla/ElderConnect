import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ActivityCard } from '../../components/cards/ActivityCard';
import { BookingFlowModal } from '../../components/modals/BookingFlowModal';

export function FamilyActivities() {
  const { activities, seniors, currentUser, currentProfile } = useApp();
  const linkedIds = currentProfile?.linkedSeniorIds || currentUser?.linkedSeniorIds || [];
  const linkedSeniors = seniors.filter(
    (s) =>
      linkedIds.includes(s.id) ||
      linkedIds.includes(s._id) ||
      s.familyUserId === currentUser?.id ||
      s.familyUserId === currentUser?._id
  );

  const [selectedSeniorId, setSelectedSeniorId] = useState(linkedSeniors[0]?.id || '');
  const [bookingActivity, setBookingActivity] = useState(null);
  const [category, setCategory] = useState('All');

  const selectedSenior =
    seniors.find((s) => s.id === selectedSeniorId || s._id === selectedSeniorId) || linkedSeniors[0] || null;
  const categories = ['All', ...new Set(activities.map((a) => a.category))];

  const filtered = activities.filter(
    (a) => a.status === 'Published' && (category === 'All' || a.category === category)
  );

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">Explore & Book for Senior</h2>
          <p className="text-sm text-ink-muted">
            Select which linked senior you are booking for, then choose an activity and private or public group.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {linkedSeniors.length > 0 ? (
            <select
              value={selectedSeniorId}
              onChange={(e) => setSelectedSeniorId(e.target.value)}
              className="ec-input py-2.5 text-sm w-auto"
            >
              {linkedSeniors.map((s) => (
                <option key={s.id} value={s.id}>
                  Booking for: {s.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-semibold text-danger bg-danger-light px-3 py-2 rounded-xl flex items-center">
              No linked seniors found (Link in Profile)
            </span>
          )}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="ec-input py-2.5 text-sm w-auto"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((act) => (
          <ActivityCard
            key={act.id}
            activity={act}
            onBook={(a) => setBookingActivity(a)}
          />
        ))}
      </div>

      <BookingFlowModal
        open={Boolean(bookingActivity)}
        onClose={() => setBookingActivity(null)}
        initialActivity={bookingActivity}
        senior={selectedSenior}
      />
    </div>
  );
}
