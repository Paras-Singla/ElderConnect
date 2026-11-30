import React, { useState } from 'react';
import { CalendarCheck, Download, ShieldCheck, Car, CreditCard, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, ReceiptModal, ConfirmModal, EmptyState } from '../../components/common/UI';
import { formatCurrency } from '../../utils/formatters';

export function SeniorBookings() {
  const {
    bookings,
    activities,
    caretakers,
    trips,
    seniors,
    currentUser,
    currentProfile,
    settings,
    retryBookingPayment,
    cancelBooking,
  } = useApp();

  const senior =
    currentProfile ||
    seniors.find(
      (s) =>
        s.id === currentUser?.linkedSeniorId ||
        s.userId === currentUser?.id ||
        s._id === currentUser?.id ||
        s.id === currentUser?.id
    );
  const myBookings = bookings.filter(
    (b) =>
      b.seniorId === senior?.id ||
      b.seniorId === senior?._id ||
      b.userId === currentUser?.id
  );

  const [receiptBooking, setReceiptBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  return (
    <div className="space-y-6">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">My Bookings & Receipts</h2>
        <p className="text-base text-ink-muted mt-1">
          View your upcoming outings, caretaker & transport details, advance payment status, and download receipts.
        </p>
      </div>

      {/* Cancellation Policy Banner */}
      <div className="rounded-2xl bg-[#FDF6E7] border border-accent/40 p-4 text-sm text-ink">
        <strong>Cancellation & Refund Policy:</strong> {settings.cancellationPolicy}
      </div>

      {myBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No Bookings Yet"
          description="Explore activities and book your first group outing to see your confirmed tickets and receipts here."
        />
      ) : (
        <div className="space-y-4">
          {myBookings.map((bk) => {
            const act = activities.find((a) => a.id === bk.activityId);
            const ct = caretakers.find((c) => c.id === bk.caretakerId);
            const tr = trips.find((t) => t.id === bk.tripId || t.groupId === bk.groupId);

            return (
              <div key={bk.id} className="ec-card p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-ink-muted">Booking #{bk.id}</span>
                      <StatusBadge status={bk.bookingStatus} />
                      <StatusBadge status={bk.paymentStatus} />
                    </div>
                    <h3 className="font-bold text-xl text-ink">{bk.activityTitle}</h3>
                    <p className="text-sm text-ink-muted mt-0.5">
                      {bk.date} • {bk.time} • {bk.venue}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-ink-muted">Advance Amount</p>
                    <p className="font-bold text-2xl text-primary">{formatCurrency(bk.amount)}</p>
                    <p className="text-xs text-ink-muted">{bk.paymentMode}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E8EFEA] text-sm">
                  <div className="rounded-xl bg-[#F7F9F6] p-4 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-ink">Assigned Caretaker</p>
                      <p className="text-ink-muted">
                        {ct ? `${ct.name} (${ct.phone}) • First-Aid Verified` : 'Assigning upon confirmation'}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F7F9F6] p-4 flex items-start gap-3">
                    <Car className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-ink">Transport & Pickup</p>
                      <p className="text-ink-muted">
                        {tr
                          ? `${tr.vehicle} • Driver: ${tr.driverName} (${tr.tripStatus})`
                          : 'Multi-stop pickup scheduled 45 mins prior'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  {bk.paymentStatus === 'Paid' && (
                    <button
                      type="button"
                      onClick={() => setReceiptBooking({ booking: bk, activity: act })}
                      className="ec-btn-primary text-sm py-2.5"
                    >
                      <Download className="w-4 h-4" /> View / Download Receipt
                    </button>
                  )}
                  {bk.paymentStatus === 'Payment Pending' && (
                    <button
                      type="button"
                      onClick={() => retryBookingPayment(bk.id, 'UPI')}
                      className="ec-btn-accent text-sm py-2.5"
                    >
                      <CreditCard className="w-4 h-4" /> Retry Payment ({formatCurrency(bk.amount)})
                    </button>
                  )}
                  {bk.bookingStatus !== 'Cancelled' && bk.bookingStatus !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(bk)}
                      className="ec-btn-secondary text-sm py-2.5 text-danger border-danger/40 hover:bg-danger-light"
                    >
                      <XCircle className="w-4 h-4" /> Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReceiptModal
        open={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
        booking={receiptBooking?.booking}
        activity={receiptBooking?.activity}
      />

      <ConfirmModal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelBooking(cancelTarget.id)}
        title="Cancel Booking?"
        message={`Are you sure you want to cancel ${cancelTarget?.activityTitle}? Refund will be processed per the NGO cancellation policy.`}
        confirmLabel="Yes, Cancel Booking"
        danger
      />
    </div>
  );
}
