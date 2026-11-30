import React from 'react';
import { Calendar, Clock, MapPin, Users, Accessibility, ArrowRight } from 'lucide-react';
import { ActivityIllustration } from '../../utils/illustrations';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function ActivityCard({ activity, onViewDetails, onBook, largeMode = false }) {
  const seatsLeft = Math.max(0, activity.totalSeats - activity.bookedSeats);
  const isFull = seatsLeft === 0 || activity.status === 'Cancelled';

  return (
    <article
      className={`ec-card overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
        isFull ? 'opacity-80' : ''
      }`}
    >
      <div>
        <div className="relative">
          <ActivityIllustration
            imageKey={activity.imageKey}
            title={activity.title}
            className="w-full h-44 object-cover"
          />
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-primary shadow-xs">
            {activity.category}
          </span>
          <span
            className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-xs ${
              isFull
                ? 'bg-danger text-white'
                : seatsLeft <= 3
                ? 'bg-accent text-ink'
                : 'bg-primary text-white'
            }`}
          >
            {activity.status === 'Cancelled'
              ? 'Cancelled'
              : isFull
              ? 'Activity Full'
              : `${seatsLeft} seats left`}
          </span>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className={`font-bold text-ink leading-snug ${largeMode ? 'text-xl' : 'text-lg'}`}>
              {activity.title}
            </h3>
            <span className="text-lg font-bold text-primary shrink-0">
              {formatCurrency(activity.price)}
            </span>
          </div>

          <p className={`text-ink-muted line-clamp-2 ${largeMode ? 'text-base' : 'text-sm'}`}>
            {activity.description}
          </p>

          <div className={`space-y-1.5 pt-1 text-ink-muted ${largeMode ? 'text-sm' : 'text-xs'}`}>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary shrink-0" />
              <span>
                {formatDate(activity.date)} • {activity.time}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary shrink-0" />
              <span>Duration: {activity.duration}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span className="truncate">{activity.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Accessibility className="w-4 h-4 text-primary shrink-0" />
              <span className="font-medium text-primary">{activity.mobilityRequirement}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {activity.accessibilityTags?.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EFF6F4] text-primary-dark"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 flex flex-wrap gap-2.5">
        {onViewDetails && (
          <button
            type="button"
            onClick={() => onViewDetails(activity)}
            className="ec-btn-secondary flex-1 text-sm py-2.5"
          >
            View Details
          </button>
        )}
        {onBook && (
          <button
            type="button"
            disabled={isFull}
            onClick={() => onBook(activity)}
            className="ec-btn-primary flex-1 text-sm py-2.5"
          >
            {isFull ? 'Full' : 'Join & Book'} <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  );
}
