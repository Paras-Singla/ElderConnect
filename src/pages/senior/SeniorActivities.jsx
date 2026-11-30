import React, { useState, useMemo } from 'react';
import { Search, Compass, Calendar, MapPin, Accessibility } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActivityCard } from '../../components/cards/ActivityCard';
import { EmptyState, Modal } from '../../components/common/UI';
import { BookingFlowModal } from '../../components/modals/BookingFlowModal';
import { formatCurrency } from '../../utils/formatters';

export function SeniorActivities() {
  const { activities, seniors, currentUser, currentProfile } = useApp();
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
      mobilityLevel: 'Independent',
      interests: [],
    };

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [mobilityFilter, setMobilityFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState(600);

  const [detailActivity, setDetailActivity] = useState(null);
  const [bookingActivity, setBookingActivity] = useState(null);

  const categories = ['All', ...new Set(activities.map((a) => a.category))];
  const locations = ['All', ...new Set(activities.map((a) => a.location))];
  const mobilities = ['All', ...new Set(activities.map((a) => a.mobilityRequirement))];

  const filtered = useMemo(() => {
    return activities.filter((act) => {
      if (act.status !== 'Published') return false;
      const matchesSearch =
        act.title.toLowerCase().includes(search.toLowerCase()) ||
        act.description.toLowerCase().includes(search.toLowerCase());
      const matchesCat = category === 'All' || act.category === category;
      const matchesLoc = locationFilter === 'All' || act.location === locationFilter;
      const matchesMob = mobilityFilter === 'All' || act.mobilityRequirement === mobilityFilter;
      const matchesDate = !dateFilter || act.date === dateFilter;
      const matchesPrice = act.price <= maxPrice;
      return matchesSearch && matchesCat && matchesLoc && matchesMob && matchesDate && matchesPrice;
    });
  }, [activities, search, category, locationFilter, mobilityFilter, dateFilter, maxPrice]);

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading font-bold text-2xl text-ink">Explore Safe Activities</h2>
            <p className="text-base text-ink-muted">
              Every outing includes a verified caretaker and pickup & drop transport.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLocationFilter('All');
              setMobilityFilter('All');
              setDateFilter('');
              setMaxPrice(600);
            }}
            className="ec-btn-secondary py-2.5 text-sm"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div className="relative">
            <Search className="w-5 h-5 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Temple, Pottery, Park..."
              className="ec-input pl-11"
            />
          </div>

          <select value={category} onChange={(e) => setCategory(e.target.value)} className="ec-input">
            {categories.map((c) => (
              <option key={c} value={c}>Category: {c}</option>
            ))}
          </select>

          <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="ec-input">
            {locations.map((l) => (
              <option key={l} value={l}>Location: {l}</option>
            ))}
          </select>

          <select value={mobilityFilter} onChange={(e) => setMobilityFilter(e.target.value)} className="ec-input">
            {mobilities.map((m) => (
              <option key={m} value={m}>Mobility: {m}</option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="ec-input"
            aria-label="Filter by date"
          />

          <div className="flex items-center gap-3 px-4 py-2 rounded-xl border border-[#CBD8D1] bg-white">
            <span className="text-sm font-semibold shrink-0">Max: {formatCurrency(maxPrice)}</span>
            <input
              type="range"
              min={150}
              max={600}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No activities match your filters"
          description="Try selecting All categories or increasing your maximum price."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              largeMode
              onViewDetails={(a) => setDetailActivity(a)}
              onBook={(a) => setBookingActivity(a)}
            />
          ))}
        </div>
      )}

      {/* Activity Details Modal */}
      <Modal
        open={Boolean(detailActivity)}
        onClose={() => setDetailActivity(null)}
        title={detailActivity?.title || 'Activity Information'}
      >
        {detailActivity && (
          <div className="space-y-4 text-base">
            <p className="text-ink-muted leading-relaxed">{detailActivity.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#F7F9F6] p-4 text-sm">
              <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> {detailActivity.date} • {detailActivity.time}</div>
              <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> {detailActivity.venue}</div>
              <div className="flex items-center gap-2"><Accessibility className="w-4 h-4 text-primary" /> {detailActivity.mobilityRequirement}</div>
              <div><strong>Price:</strong> {formatCurrency(detailActivity.price)} ({detailActivity.totalSeats - detailActivity.bookedSeats} seats left)</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {detailActivity.accessibilityTags?.map((t) => (
                <span key={t} className="px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
                  {t}
                </span>
              ))}
            </div>
            <div className="flex justify-end gap-3 pt-3">
              <button type="button" onClick={() => setDetailActivity(null)} className="ec-btn-secondary">
                Close
              </button>
              <button
                type="button"
                disabled={detailActivity.totalSeats - detailActivity.bookedSeats <= 0}
                onClick={() => {
                  const chosen = detailActivity;
                  setDetailActivity(null);
                  setBookingActivity(chosen);
                }}
                className="ec-btn-primary"
              >
                Book This Activity →
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* 9-Step Booking & Payment Flow Modal */}
      <BookingFlowModal
        open={Boolean(bookingActivity)}
        onClose={() => setBookingActivity(null)}
        initialActivity={bookingActivity}
        senior={senior}
      />
    </div>
  );
}
