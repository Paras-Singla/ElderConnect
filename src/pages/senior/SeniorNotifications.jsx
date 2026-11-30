import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../../components/common/UI';

export function SeniorNotifications({ role = 'senior' }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();

  const items = notifications.filter((n) => !n.targetRoles || n.targetRoles.includes(role));

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">Notifications</h2>
          <p className="text-sm text-ink-muted">
            Activity alerts, booking confirmations, pickup status, medication reminders & SOS updates.
          </p>
        </div>
        <button type="button" onClick={markAllNotificationsRead} className="ec-btn-secondary text-sm py-2.5">
          <CheckCheck className="w-4 h-4" /> Mark All as Read
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up!"
          description="New alerts about bookings, pickups, and reminders will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`ec-card p-5 cursor-pointer flex items-start justify-between gap-4 transition-colors ${
                !n.read ? 'border-l-4 border-l-primary bg-primary-50/40' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-white border border-[#DCE6E0] text-primary">
                    {n.type}
                  </span>
                  {!n.read && (
                    <span className="w-2.5 h-2.5 rounded-full bg-danger" title="Unread" />
                  )}
                </div>
                <h3 className="font-bold text-base text-ink">{n.title}</h3>
                <p className="text-sm text-ink-muted">{n.message}</p>
              </div>
              <span className="text-xs text-ink-light shrink-0">{n.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
