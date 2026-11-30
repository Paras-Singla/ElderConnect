import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';
import { formatCurrency, downloadCSV } from '../../utils/formatters';

export function AdminBookingsPayments({ defaultTab = 'bookings' }) {
  const { bookings, payments, cancelBooking } = useApp();
  const [tab, setTab] = useState(defaultTab);

  React.useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">
            {tab === 'bookings' ? 'Booking Management' : 'Payment & Refund Management'}
          </h2>
          <p className="text-sm text-ink-muted">
            Monitor advance payments, booking confirmations, cancellations, and refunds.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={tab === 'bookings' ? 'ec-btn-primary text-sm py-2' : 'ec-btn-secondary text-sm py-2'}
          >
            Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={tab === 'payments' ? 'ec-btn-primary text-sm py-2' : 'ec-btn-secondary text-sm py-2'}
          >
            Payments ({payments.length})
          </button>
          <button
            type="button"
            onClick={() =>
              downloadCSV(
                tab === 'bookings' ? 'elderconnect-bookings.csv' : 'elderconnect-payments.csv',
                tab === 'bookings' ? bookings : payments
              )
            }
            className="ec-btn-secondary text-sm py-2"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {tab === 'bookings' ? (
        <div className="ec-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F9F6] text-ink-muted text-xs uppercase border-b border-[#E3EBE6]">
                <tr>
                  <th className="py-3.5 px-4">Booking ID</th>
                  <th className="py-3.5 px-4">Senior</th>
                  <th className="py-3.5 px-4">Activity</th>
                  <th className="py-3.5 px-4">Group</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F1]">
                {bookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-[#FAFDFB]">
                    <td className="py-3.5 px-4 font-bold">{bk.id}</td>
                    <td className="py-3.5 px-4">{bk.seniorName}</td>
                    <td className="py-3.5 px-4">{bk.activityTitle}</td>
                    <td className="py-3.5 px-4 text-xs">{bk.groupName}</td>
                    <td className="py-3.5 px-4 font-bold text-primary">{formatCurrency(bk.amount)}</td>
                    <td className="py-3.5 px-4"><StatusBadge status={bk.paymentStatus} /></td>
                    <td className="py-3.5 px-4"><StatusBadge status={bk.bookingStatus} /></td>
                    <td className="py-3.5 px-4 text-right">
                      {bk.bookingStatus !== 'Cancelled' && bk.bookingStatus !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => cancelBooking(bk.id)}
                          className="text-xs font-bold text-danger hover:underline"
                        >
                          Cancel & Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="ec-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F9F6] text-ink-muted text-xs uppercase border-b border-[#E3EBE6]">
                <tr>
                  <th className="py-3.5 px-4">Payment ID</th>
                  <th className="py-3.5 px-4">Booking</th>
                  <th className="py-3.5 px-4">Payer</th>
                  <th className="py-3.5 px-4">Mode</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Refund</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F1]">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFDFB]">
                    <td className="py-3.5 px-4 font-bold">{p.id}</td>
                    <td className="py-3.5 px-4">{p.bookingId}</td>
                    <td className="py-3.5 px-4">{p.userName}</td>
                    <td className="py-3.5 px-4">{p.mode}</td>
                    <td className="py-3.5 px-4 font-bold text-primary">{formatCurrency(p.amount)}</td>
                    <td className="py-3.5 px-4">{formatCurrency(p.refundAmount)}</td>
                    <td className="py-3.5 px-4"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
