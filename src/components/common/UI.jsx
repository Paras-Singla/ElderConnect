import React from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Info,
  AlertTriangle,
  X,
  ChevronRight,
  Type,
  Contrast,
  Download,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadReceiptFile, formatCurrency } from '../../utils/formatters';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  const styles = {
    success: 'bg-[#EFF6F4] border-primary text-ink',
    error: 'bg-danger-light border-danger text-danger-dark',
    warning: 'bg-[#FDF6E7] border-accent-dark text-ink',
    info: 'bg-white border-secondary text-ink',
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-danger shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-accent-dark shrink-0" />,
    info: <Info className="w-5 h-5 text-primary shrink-0" />,
  };

  return (
    <div
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 rounded-2xl border-2 px-4 py-3.5 shadow-elevated ${
            styles[toast.type] || styles.success
          }`}
        >
          {icons[toast.type] || icons.success}
          <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="p-1 rounded-lg hover:bg-black/5"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Verified: 'bg-primary-50 text-primary border-primary/20',
    Approved: 'bg-primary-50 text-primary border-primary/20',
    Confirmed: 'bg-primary-50 text-primary border-primary/20',
    Paid: 'bg-primary-50 text-primary border-primary/20',
    Taken: 'bg-primary-50 text-primary border-primary/20',
    Completed: 'bg-[#EAF4EF] text-primary-dark border-primary/30',
    'Trip completed': 'bg-[#EAF4EF] text-primary-dark border-primary/30',
    Published: 'bg-primary-50 text-primary border-primary/20',
    Resolved: 'bg-primary-50 text-primary border-primary/20',
    Accepted: 'bg-primary-50 text-primary border-primary/20',
    Forming: 'bg-[#FDF6E7] text-[#946418] border-accent/40',
    Pending: 'bg-[#FDF6E7] text-[#946418] border-accent/40',
    Due: 'bg-[#FDF6E7] text-[#946418] border-accent/40',
    Upcoming: 'bg-[#EFF3F8] text-[#35547A] border-[#CBD8E8]',
    'On the way': 'bg-[#EFF3F8] text-[#35547A] border-[#CBD8E8]',
    'Picked Up': 'bg-[#EFF3F8] text-[#35547A] border-[#CBD8E8]',
    'At Venue': 'bg-primary-50 text-primary border-primary/20',
    'Dropped Off': 'bg-[#EAF4EF] text-primary-dark border-primary/30',
    Active: 'bg-danger-light text-danger border-danger/30',
    Missed: 'bg-danger-light text-danger border-danger/30',
    Cancelled: 'bg-danger-light text-danger border-danger/30',
    Rejected: 'bg-danger-light text-danger border-danger/30',
    'Payment Pending': 'bg-danger-light text-danger border-danger/30',
    'Failed - Retry Offered': 'bg-danger-light text-danger border-danger/30',
  };

  const cls = map[status] || 'bg-[#F0F4F2] text-ink-muted border-[#D9E3DE]';

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cls}`}>
      {status}
    </span>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-2xl' }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative w-full ${maxWidth} bg-white rounded-3xl shadow-elevated border border-[#E3EBE6] my-8 overflow-hidden`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8EFEA] bg-[#FAFDFB]">
          <h3 className="text-lg sm:text-xl font-bold text-ink">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#EAF1ED] text-ink-muted transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-ink-muted text-base leading-relaxed mb-6">{message}</p>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onClose} className="ec-btn-secondary">
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={danger ? 'ec-btn-danger' : 'ec-btn-primary'}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="ec-card p-10 text-center flex flex-col items-center justify-center">
      <div className="w-16 h-16 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mb-4">
        {Icon && <Icon className="w-8 h-8" />}
      </div>
      <h3 className="text-lg font-bold text-ink mb-1">{title}</h3>
      <p className="text-sm text-ink-muted max-w-md mb-5">{description}</p>
      {action}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="ec-card p-5 animate-pulse space-y-3">
      <div className="h-36 bg-[#E6EFEA] rounded-xl" />
      <div className="h-5 bg-[#E6EFEA] rounded w-3/4" />
      <div className="h-4 bg-[#EEF4F1] rounded w-1/2" />
      <div className="h-10 bg-[#E6EFEA] rounded-xl w-full mt-4" />
    </div>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-ink-muted flex-wrap">
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && <ChevronRight className="w-4 h-4 text-ink-light" />}
          <span className={idx === items.length - 1 ? 'font-semibold text-primary' : ''}>
            {item.label}
          </span>
        </React.Fragment>
      ))}
    </nav>
  );
}

// --- ENTERPRISE DESIGN SYSTEM ATOMS ---

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon: Icon,
  iconPosition = 'left',
  disabled,
  className = '',
  type = 'button',
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none select-none';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 min-h-[32px]',
    md: 'text-sm px-4 py-2.5 gap-2 min-h-[42px]',
    lg: 'text-base px-6 py-3.5 gap-2.5 min-h-[50px]',
  };

  const variantClasses = {
    primary: 'bg-primary text-white shadow-sm hover:bg-primary-dark',
    secondary: 'bg-white text-primary border border-primary/30 shadow-sm hover:bg-primary-50',
    accent: 'bg-accent text-ink shadow-sm hover:bg-accent-dark hover:text-white',
    danger: 'bg-danger text-white shadow-sm hover:bg-danger-dark',
    ghost: 'bg-transparent text-ink-muted hover:bg-ink-subtle hover:text-ink',
    outline: 'bg-transparent text-ink border border-ink-border hover:bg-ink-subtle',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${sizeClasses[size] || sizeClasses.md} ${
        variantClasses[variant] || variantClasses.primary
      } ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin w-4 h-4 mr-1 shrink-0" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
          {children}
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
}

export function AlertBanner({
  variant = 'info',
  title,
  children,
  action,
  className = '',
}) {
  const styles = {
    info: {
      bg: 'bg-primary-50 border-primary/20 text-ink',
      icon: <Info className="w-5 h-5 text-primary shrink-0" />,
    },
    success: {
      bg: 'bg-[#EFF8F4] border-primary/30 text-ink',
      icon: <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />,
    },
    warning: {
      bg: 'bg-[#FAF6EC] border-accent/40 text-ink',
      icon: <AlertTriangle className="w-5 h-5 text-accent-dark shrink-0" />,
    },
    danger: {
      bg: 'bg-danger-50 border-danger/25 text-danger-dark',
      icon: <AlertCircle className="w-5 h-5 text-danger shrink-0" />,
    },
  };

  const current = styles[variant] || styles.info;

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-4 flex items-start gap-3.5 ${current.bg} ${className}`}
    >
      {current.icon}
      <div className="flex-1 text-sm leading-relaxed">
        {title && <h4 className="font-bold text-ink mb-0.5">{title}</h4>}
        <div className="text-ink-muted">{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize = 10,
}) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems || currentPage * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-white border-t border-ink-border text-xs sm:text-sm text-ink-muted">
      <div>
        {totalItems ? (
          <span>
            Showing <strong className="text-ink">{startItem}</strong> to{' '}
            <strong className="text-ink">{endItem}</strong> of{' '}
            <strong className="text-ink">{totalItems}</strong> entries
          </span>
        ) : (
          <span>Page {currentPage} of {totalPages}</span>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="px-3 py-1.5 rounded-lg border border-ink-border text-ink hover:bg-ink-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium"
        >
          Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
          .map((page, idx, arr) => (
            <React.Fragment key={page}>
              {idx > 0 && page - arr[idx - 1] > 1 && <span className="px-1 text-ink-light">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(page)}
                className={`w-8 h-8 rounded-lg font-medium text-xs transition-colors ${
                  currentPage === page
                    ? 'bg-primary text-white shadow-xs'
                    : 'border border-ink-border text-ink hover:bg-ink-subtle'
                }`}
              >
                {page}
              </button>
            </React.Fragment>
          ))}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="px-3 py-1.5 rounded-lg border border-ink-border text-ink hover:bg-ink-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="w-full bg-white rounded-2xl border border-ink-border overflow-hidden animate-pulse">
      <div className="h-12 bg-ink-subtle border-b border-ink-border" />
      <div className="divide-y divide-ink-border/50">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="p-4 flex gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className="h-4 bg-ink-subtle/80 rounded"
                style={{ width: `${Math.max(40, 100 / cols + (c % 2 ? 10 : -10))}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AccessibilityControls({ compact = false }) {
  const { accessibility, toggleLargeText, toggleHighContrast } = useApp();

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggleLargeText}
        title="Toggle Large Text Accessibility Mode"
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
          accessibility.largeText
            ? 'bg-primary text-white border-primary'
            : 'bg-white text-ink border-[#CBD8D1] hover:bg-primary-50'
        }`}
      >
        <Type className="w-4 h-4" />
        {!compact && <span>{accessibility.largeText ? 'Large Text: ON' : 'Large Text'}</span>}
      </button>
      <button
        type="button"
        onClick={toggleHighContrast}
        title="Toggle High Contrast Mode"
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
          accessibility.highContrast
            ? 'bg-ink text-white border-ink'
            : 'bg-white text-ink border-[#CBD8D1] hover:bg-primary-50'
        }`}
      >
        <Contrast className="w-4 h-4" />
        {!compact && <span className="hidden md:inline">Contrast</span>}
      </button>
    </div>
  );
}

export function ReceiptModal({ open, onClose, booking, activity }) {
  if (!open || !booking) return null;

  return (
    <Modal open={open} onClose={onClose} title="Booking & Advance Payment Receipt" maxWidth="max-w-lg">
      <div className="space-y-5">
        <div className="flex items-center justify-between bg-primary-50 border border-primary/20 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-ink">ElderConnect NGO</p>
              <p className="text-xs text-ink-muted">Verified Outing & Transport Receipt</p>
            </div>
          </div>
          <StatusBadge status={booking.paymentStatus} />
        </div>

        <div className="divide-y divide-[#E8EFEA] text-sm">
          <div className="py-2.5 flex justify-between">
            <span className="text-ink-muted">Receipt Number</span>
            <span className="font-bold text-ink">{booking.receiptId || `REC-${booking.id}`}</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-ink-muted">Booking ID</span>
            <span className="font-semibold text-ink">{booking.id}</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-ink-muted">Senior Participant</span>
            <span className="font-semibold text-ink">{booking.seniorName}</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-ink-muted">Activity</span>
            <span className="font-semibold text-ink text-right">{activity?.title || booking.activityTitle}</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-ink-muted">Schedule</span>
            <span className="font-semibold text-ink">
              {booking.date} • {booking.time}
            </span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-ink-muted">Group</span>
            <span className="font-semibold text-ink">
              {booking.groupName} ({booking.groupType})
            </span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-ink-muted">Payment Method</span>
            <span className="font-semibold text-ink">{booking.paymentMode}</span>
          </div>
          <div className="py-3 flex justify-between items-center text-base">
            <span className="font-bold text-ink">Total Advance Paid</span>
            <span className="font-bold text-primary text-xl">{formatCurrency(booking.amount)}</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#F7F9F6] p-3.5 text-xs text-ink-muted border border-[#E3EBE6]">
          <strong>Cancellation Policy:</strong> 100% refund up to 24 hours before pickup; 50% refund between 12–24 hours. Simulated frontend receipt for demonstration.
        </div>

        <div className="flex flex-wrap gap-3 justify-end">
          <button type="button" onClick={() => window.print()} className="ec-btn-secondary">
            <Printer className="w-4 h-4" /> Print
          </button>
          <button
            type="button"
            onClick={() => downloadReceiptFile(booking, activity, booking.seniorName)}
            className="ec-btn-primary"
          >
            <Download className="w-4 h-4" /> Download Receipt
          </button>
        </div>
      </div>
    </Modal>
  );
}
