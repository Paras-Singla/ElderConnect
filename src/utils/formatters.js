export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeNow() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function maskIdNumber(idStr) {
  if (!idStr) return 'XXXX-XXXX-0000';
  const digits = idStr.replace(/\D/g, '');
  const last4 = digits.slice(-4).padStart(4, '0');
  return `XXXX-XXXX-${last4}`;
}

export function downloadReceiptFile(booking, activity, seniorName) {
  const receiptHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>ElderConnect Receipt - ${booking.receiptId || booking.id}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #F7F9F6; color: #25352F; padding: 32px; }
    .box { max-width: 640px; margin: 0 auto; background: #fff; border: 2px solid #2F6B5F; border-radius: 16px; padding: 28px; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #E3EBE6; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: bold; color: #2F6B5F; }
    .badge { background: #D9EAE5; color: #2F6B5F; padding: 4px 12px; border-radius: 999px; font-weight: bold; font-size: 13px; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #E3EBE6; }
    .total { font-size: 18px; font-weight: bold; color: #2F6B5F; padding-top: 12px; }
    .note { margin-top: 20px; font-size: 12px; color: #53675F; background: #F7F9F6; padding: 12px; border-radius: 8px; }
  </style>
</head>
<body>
  <div class="box">
    <div class="header">
      <div>
        <div class="brand">ElderConnect NGO</div>
        <div style="font-size:13px;color:#53675F;">Senior Citizen Engagement & Mobility Platform</div>
      </div>
      <div class="badge">${booking.paymentStatus}</div>
    </div>
    <h2 style="margin-top:0;">Booking & Advance Payment Receipt</h2>
    <div class="row"><span>Receipt No:</span><strong>${booking.receiptId || 'REC-' + booking.id}</strong></div>
    <div class="row"><span>Booking ID:</span><strong>${booking.id}</strong></div>
    <div class="row"><span>Participant:</span><strong>${seniorName}</strong></div>
    <div class="row"><span>Activity:</span><strong>${activity?.title || booking.activityTitle}</strong></div>
    <div class="row"><span>Date & Time:</span><strong>${activity?.date || booking.date} • ${activity?.time || ''}</strong></div>
    <div class="row"><span>Venue:</span><strong>${activity?.venue || booking.venue}</strong></div>
    <div class="row"><span>Payment Mode:</span><strong>${booking.paymentMode}</strong></div>
    <div class="row"><span>Seats / Group:</span><strong>${booking.seatsBooked || 1} seat(s) (${booking.groupType || 'Public'} Group)</strong></div>
    <div class="row total"><span>Advance Paid:</span><span>₹${booking.amount}</span></div>
    <div class="note">
      <strong>Cancellation Policy:</strong> Free full refund if cancelled 24+ hours before activity start. 50% refund between 12–24 hours. Simulated frontend receipt for ElderConnect demonstration.
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([receiptHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ElderConnect-Receipt-${booking.receiptId || booking.id}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadCSV(filename, rows) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
