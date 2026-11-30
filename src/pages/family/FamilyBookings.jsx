import React, { useState } from 'react';
import { Download, CreditCard } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, ReceiptModal } from '../../components/common/UI';
import { formatCurrency } from '../../utils/formatters';

export function FamilyBookings() {
  const { currentUser, currentProfile, bookings, payments, activities, retryBookingPayment } = useApp();
  const linkedIds = currentProfile?.linkedSeniorIds || currentUser?.linkedSeniorIds || [];
  const familyBookings = bookings.filter(
    (b) =>
      linkedIds.includes(b.seniorId) ||
      b.userId === currentUser?.id ||
      b.userId === currentUser?._id
  );
  const [receiptTarget, setReceiptTarget] = useState(null);

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Booking & Payment Management</h2>
        <p className="text-sm text-ink-muted">
          Complete pending advance payments, view payment history, and download official receipts.
        </p>
      </div>

      {familyBookings.length === 0 ? (
        <div className="ec-card p-10 text-center space-y-3">
          <CreditCard className="w-12 h-12 text-ink-muted/40 mx-auto" />
          <h3 className="font-bold text-lg text-ink">No Activity Bookings Yet</h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You haven't booked any group outings for your linked seniors yet. Explore available activities to reserve a verified group outing with safe transit.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {familyBookings.map((bk) => {
          const act = activities.find((a) => a.id === bk.activityId);
          return (
            <div key={bk.id} className="ec-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-ink-muted">{bk.id}</span>
                  <StatusBadge status={bk.bookingStatus} />
                  <StatusBadge status={bk.paymentStatus} />
                </div>
                <h3 className="font-bold text-lg text-ink">{bk.activityTitle}</h3>
                <p className="text-xs text-ink-muted">
                  Senior: <strong>{bk.seniorName}</strong> • {bk.date} • {bk.time} • {bk.groupName}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-xl text-primary">{formatCurrency(bk.amount)}</span>
                {bk.paymentStatus === 'Paid' ? (
                  <button
                    type="button"
                    onClick={() => setReceiptTarget({ booking: bk, activity: act })}
                    className="ec-btn-secondary text-xs py-2 px-3.5"
                  >
                    <Download className="w-4 h-4" /> Receipt
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => retryBookingPayment(bk.id, 'UPI')}
                    className="ec-btn-accent text-xs py-2 px-3.5"
                  >
                    <CreditCard className="w-4 h-4" /> Pay Advance Now
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Payment History Table */}
      <div className="ec-card p-6 space-y-4">
        <h3 className="font-bold text-lg text-ink">Payment Transaction History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F9F6] text-ink-muted text-xs uppercase">
              <tr>
                <th className="py-3 px-4">Payment ID</th>
                <th className="py-3 px-4">Activity</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F1]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-bold">{p.id}</td>
                  <td className="py-3 px-4">{p.activityTitle}</td>
                  <td className="py-3 px-4">{p.mode}</td>
                  <td className="py-3 px-4">{p.date}</td>
                  <td className="py-3 px-4 font-bold text-primary">{formatCurrency(p.amount)}</td>
                  <td className="py-3 px-4"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptModal
        open={Boolean(receiptTarget)}
        onClose={() => setReceiptTarget(null)}
        booking={receiptTarget?.booking}
        activity={receiptTarget?.activity}
      />
    </div>
  );
}
