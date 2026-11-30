import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Calendar, MapPin, Accessibility, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActivityCard } from '../../components/cards/ActivityCard';
import { EmptyState, Modal } from '../../components/common/UI';
import { formatCurrency } from '../../utils/formatters';

export function PublicActivitiesPage() {
  const { activities, currentUser } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [mobilityFilter, setMobilityFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState(600);
  const [detailActivity, setDetailActivity] = useState(null);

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
      const matchesPrice = act.price <= maxPrice;
      return matchesSearch && matchesCat && matchesLoc && matchesMob && matchesPrice;
    });
  }, [activities, search, category, locationFilter, mobilityFilter, maxPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
          Explore Supervised Outings
        </span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl text-ink">
          Activities & Workshops Nearby
        </h1>
        <p className="text-ink-muted">
          Filter by category, neighborhood, price, or mobility support.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="ec-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search temple visit, pottery, yoga..."
            className="ec-input pl-10 py-2.5 text-sm"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="ec-input py-2.5 text-sm"
          aria-label="Filter by category"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </select>

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="ec-input py-2.5 text-sm"
          aria-label="Filter by location"
        >
          {locations.map((l) => (
            <option key={l} value={l}>
              Area: {l}
            </option>
          ))}
        </select>

        <select
          value={mobilityFilter}
          onChange={(e) => setMobilityFilter(e.target.value)}
          className="ec-input py-2.5 text-sm"
          aria-label="Filter by mobility"
        >
          {mobilities.map((m) => (
            <option key={m} value={m}>
              Mobility: {m}
            </option>
          ))}
        </select>

        <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#EEF4F1] text-sm">
          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4 text-primary" />
            <span>Max Price: <strong>{formatCurrency(maxPrice)}</strong></span>
            <input
              type="range"
              min={150}
              max={600}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-primary"
            />
          </div>
          <span className="text-ink-muted font-medium">
            Showing {filtered.length} activity(ies)
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching activities found"
          description="Try increasing the maximum price or resetting your location and mobility filters."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setLocationFilter('All');
                setMobilityFilter('All');
                setMaxPrice(600);
              }}
              className="ec-btn-secondary text-sm"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              onViewDetails={(a) => setDetailActivity(a)}
              onBook={() => navigate(currentUser ? `/${currentUser.role}` : '/login')}
            />
          ))}
        </div>
      )}

      <Modal
        open={Boolean(detailActivity)}
        onClose={() => setDetailActivity(null)}
        title={detailActivity?.title || 'Activity Details'}
      >
        {detailActivity && (
          <div className="space-y-4">
            <p className="text-ink-muted text-sm leading-relaxed">{detailActivity.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F7F9F6] p-4 rounded-2xl text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span>{detailActivity.date} • {detailActivity.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span>{detailActivity.venue}</span>
              </div>
              <div className="flex items-center gap-2">
                <Accessibility className="w-4 h-4 text-primary" />
                <span>{detailActivity.mobilityRequirement}</span>
              </div>
              <div>
                <strong>Advance Price:</strong> {formatCurrency(detailActivity.price)}
              </div>
            </div>
            <div>
              <p className="font-bold text-sm text-ink mb-2">Accessibility & Comfort Tags:</p>
              <div className="flex flex-wrap gap-2">
                {detailActivity.accessibilityTags?.map((t) => (
                  <span key={t} className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setDetailActivity(null)} className="ec-btn-secondary text-sm">
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setDetailActivity(null);
                  navigate(currentUser ? `/${currentUser.role}` : '/login');
                }}
                className="ec-btn-primary text-sm"
              >
                {currentUser ? 'Book Inside Dashboard →' : 'Sign In to Book →'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
