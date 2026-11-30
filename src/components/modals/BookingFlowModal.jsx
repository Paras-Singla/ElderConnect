import React, { useState } from 'react';
import {
  CheckCircle2,
  Users,
  UserPlus,
  CreditCard,
  Smartphone,
  Building2,
  ShieldCheck,
  AlertCircle,
  Download,
  Sparkles,
  MapPin,
  Accessibility,
  Clock,
  Trash2,
} from 'lucide-react';
import { Modal, StatusBadge } from '../common/UI';
import { useApp } from '../../context/AppContext';
import { formatCurrency, downloadReceiptFile } from '../../utils/formatters';

const STEPS = [
  'Select Activity',
  'Group Type',
  'Group Size / Guests',
  'Review Group',
  'Booking Summary',
  'Policy & Advance',
  'Simulate Payment',
  'Confirmation',
  'Receipt',
];

export function BookingFlowModal({ open, onClose, initialActivity, senior }) {
  const {
    activities,
    groups,
    seniors,
    currentUser,
    currentProfile,
    settings,
    completeBookingFlow,
  } = useApp();

  const userSenior =
    senior ||
    currentProfile ||
    seniors.find(
      (s) =>
        s.id === currentUser?.linkedSeniorId ||
        s.userId === currentUser?.id ||
        s._id === currentUser?.id ||
        s.id === currentUser?.id
    );

  const [step, setStep] = useState(initialActivity ? 2 : 1);
  const [selectedActivityId, setSelectedActivityId] = useState(initialActivity?.id || activities[0]?.id);
  const [selectedSeniorId, setSelectedSeniorId] = useState(userSenior?.id || userSenior?._id || '');
  const [groupType, setGroupType] = useState('Public'); // 'Public' | 'Private'
  const [preferredSize, setPreferredSize] = useState(4);
  const [selectedExistingGroupId, setSelectedExistingGroupId] = useState('');
  const [guestProfiles, setGuestProfiles] = useState([]);
  const [guestForm, setGuestForm] = useState({ name: '', relation: 'Friend', mobility: 'Independent', age: '69' });
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [simulateFailNext, setSimulateFailNext] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [completedBooking, setCompletedBooking] = useState(null);

  React.useEffect(() => {
    if (open) {
      setStep(initialActivity ? 2 : 1);
      if (initialActivity) setSelectedActivityId(initialActivity.id);
      if (userSenior) setSelectedSeniorId(userSenior.id || userSenior._id);
      setCompletedBooking(null);
      setPaymentError('');
    }
  }, [open, initialActivity, userSenior]);

  const activity = activities.find((a) => a.id === selectedActivityId) || activities[0];
  const activeSenior =
    seniors.find((s) => s.id === selectedSeniorId || s._id === selectedSeniorId) ||
    userSenior || {
      id: currentUser?.id,
      name: currentUser?.name || 'Senior Citizen',
      neighborhood: 'Patiala Central',
      mobilityLevel: 'Independent',
    };
  const matchingPublicGroups = groups.filter(
    (g) => g.activityId === activity?.id && g.type === 'Public' && g.status !== 'Completed'
  );

  const seatsBooked = 1 + (groupType === 'Private' ? guestProfiles.length : 0);
  const totalAmount = (activity?.price || 0) * seatsBooked;

  const addGuest = () => {
    if (!guestForm.name.trim()) return;
    setGuestProfiles((prev) => [...prev, { ...guestForm, id: Date.now() }]);
    setGuestForm({ name: '', relation: 'Friend', mobility: 'Independent', age: '69' });
  };

  const removeGuest = (id) => {
    setGuestProfiles((prev) => prev.filter((g) => g.id !== id));
  };

  const handleSimulatePayment = (shouldSucceed) => {
    if (!shouldSucceed) {
      setPaymentError(
        'Simulated payment gateway declined the transaction. Your seat is temporarily held — you may retry payment now.'
      );
      return;
    }
    setPaymentError('');
    const result = completeBookingFlow({
      activity,
      senior: activeSenior,
      groupType,
      preferredSize,
      guestProfiles,
      existingGroupId: selectedExistingGroupId || null,
      paymentMode,
      simulateSuccess: true,
    });
    setCompletedBooking(result);
    setStep(8);
  };

  if (!open) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Activity Booking — Step ${step} of 9: ${STEPS[step - 1]}`}
      maxWidth="max-w-3xl"
    >
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-ink-muted mb-2">
          <span className="font-semibold text-primary">
            Step {step}/9: {STEPS[step - 1]}
          </span>
          <span>{Math.round((step / 9) * 100)}% complete</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#E8EFEA] overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300 rounded-full"
            style={{ width: `${(step / 9) * 100}%` }}
          />
        </div>
      </div>

      {/* Step 1: Select Activity */}
      {step === 1 && (
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">Choose an activity and senior participant:</p>
          <div>
            <label className="ec-label">Booking For Senior Citizen</label>
            <select
              value={selectedSeniorId}
              onChange={(e) => setSelectedSeniorId(e.target.value)}
              className="ec-input"
            >
              {seniors.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.neighborhood} • {s.mobilityLevel})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
            {activities
              .filter((a) => a.status === 'Published' && a.totalSeats - a.bookedSeats > 0)
              .map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setSelectedActivityId(act.id)}
                  className={`text-left p-4 rounded-2xl border-2 transition-all ${
                    act.id === selectedActivityId
                      ? 'border-primary bg-primary-50'
                      : 'border-[#E3EBE6] hover:border-secondary'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-bold text-ink text-sm">{act.title}</p>
                    <span className="font-bold text-primary text-sm">{formatCurrency(act.price)}</span>
                  </div>
                  <p className="text-xs text-ink-muted mt-1">
                    {act.date} • {act.time}
                  </p>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Step 2: Select Private or Public Group */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-4 flex flex-wrap justify-between gap-2">
            <div>
              <p className="text-xs text-ink-muted">Selected Activity</p>
              <p className="font-bold text-ink">{activity?.title}</p>
              <p className="text-xs text-ink-muted">
                {activity?.date} • {activity?.time} • {activity?.venue}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-ink-muted">Participant</p>
              <p className="font-bold text-primary">{activeSenior?.name}</p>
            </div>
          </div>

          <p className="text-sm font-semibold text-ink">How would you like to join?</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                setGroupType('Public');
                setSelectedExistingGroupId('');
              }}
              className={`text-left p-5 rounded-2xl border-2 transition-all ${
                groupType === 'Public'
                  ? 'border-primary bg-primary-50'
                  : 'border-[#E3EBE6] hover:border-secondary'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-ink">Public Matched Group</h4>
              <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
                Get paired with 4–6 compatible seniors within 3–5 km based on shared interests, mobility, and timing.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setGroupType('Private');
                setSelectedExistingGroupId('');
              }}
              className={`text-left p-5 rounded-2xl border-2 transition-all ${
                groupType === 'Private'
                  ? 'border-primary bg-primary-50'
                  : 'border-[#E3EBE6] hover:border-secondary'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-accent text-ink flex items-center justify-center mb-3">
                <UserPlus className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-ink">Private Group (Friends / Family)</h4>
              <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
                Create your own private outing group and add known friends or neighbors using simple guest profiles.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Choose Group Size / Add Guest Profiles */}
      {step === 3 && (
        <div className="space-y-5">
          {groupType === 'Public' ? (
            <>
              <div>
                <label className="ec-label">Preferred Group Size (4–6 members)</label>
                <div className="flex gap-3">
                  {[4, 5, 6].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPreferredSize(size)}
                      className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${
                        preferredSize === size
                          ? 'border-primary bg-primary text-white'
                          : 'border-[#CBD8D1] bg-white text-ink'
                      }`}
                    >
                      {size} Members
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAFDFB] border border-[#E3EBE6] p-4 space-y-3">
                <p className="font-bold text-sm text-ink">Peer Matching Criteria Applied Automatically:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8EFEA]">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span>Distance: <strong>3–5 km ({activeSenior?.neighborhood})</strong></span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8EFEA]">
                    <Accessibility className="w-4 h-4 text-primary" />
                    <span>Mobility: <strong>{activeSenior?.mobilityLevel}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8EFEA]">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>Timing: <strong>{activity?.time}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8EFEA]">
                    <Users className="w-4 h-4 text-primary" />
                    <span>Interests: <strong>{activity?.category}</strong></span>
                  </div>
                </div>
              </div>

              {matchingPublicGroups.length > 0 && (
                <div>
                  <p className="ec-label">Or Join an Existing Forming Group for This Activity:</p>
                  <div className="space-y-2">
                    {matchingPublicGroups.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() =>
                          setSelectedExistingGroupId(selectedExistingGroupId === g.id ? '' : g.id)
                        }
                        className={`w-full text-left p-3.5 rounded-xl border-2 flex items-center justify-between ${
                          selectedExistingGroupId === g.id
                            ? 'border-primary bg-primary-50'
                            : 'border-[#E3EBE6] bg-white'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm text-ink">{g.name}</p>
                          <p className="text-xs text-ink-muted">
                            {g.members.length}/{g.preferredSize} members • {g.matchingCriteria.matchScore}% match
                          </p>
                        </div>
                        <StatusBadge status={g.status} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F7F9F6] border border-[#E3EBE6] p-4 space-y-3">
                <p className="font-bold text-sm text-ink">Add Known Members (Guest Profiles)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="Guest Full Name"
                    value={guestForm.name}
                    onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                    className="ec-input text-sm py-2.5"
                  />
                  <input
                    type="text"
                    placeholder="Relation (e.g. Neighbor)"
                    value={guestForm.relation}
                    onChange={(e) => setGuestForm({ ...guestForm, relation: e.target.value })}
                    className="ec-input text-sm py-2.5"
                  />
                  <select
                    value={guestForm.mobility}
                    onChange={(e) => setGuestForm({ ...guestForm, mobility: e.target.value })}
                    className="ec-input text-sm py-2.5"
                  >
                    <option value="Independent">Independent</option>
                    <option value="Walking Stick">Walking Stick</option>
                    <option value="Wheelchair Friendly">Wheelchair</option>
                  </select>
                </div>
                <button type="button" onClick={addGuest} className="ec-btn-secondary text-sm py-2">
                  <UserPlus className="w-4 h-4" /> Add Guest Member
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-ink">
                  Private Group Roster ({1 + guestProfiles.length} member(s)):
                </p>
                <div className="p-3 rounded-xl bg-primary-50 border border-primary/20 flex justify-between text-sm">
                  <span className="font-semibold">{activeSenior?.name} (Primary Member)</span>
                  <span className="text-primary font-medium">{activeSenior?.mobilityLevel}</span>
                </div>
                {guestProfiles.map((g) => (
                  <div
                    key={g.id}
                    className="p-3 rounded-xl bg-white border border-[#E3EBE6] flex items-center justify-between text-sm"
                  >
                    <div>
                      <span className="font-semibold">{g.name}</span>{' '}
                      <span className="text-xs text-ink-muted">({g.relation} • {g.mobility})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeGuest(g.id)}
                      className="text-danger p-1.5 hover:bg-danger-light rounded-lg"
                      aria-label="Remove guest"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Review Group Information */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="ec-card p-5 bg-[#FAFDFB] space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-ink">Proposed Group Preview</h4>
              <StatusBadge status="Forming" />
            </div>
            <p className="text-sm text-ink-muted">
              Group Type: <strong>{groupType}</strong> • Target Size:{' '}
              <strong>{groupType === 'Private' ? `${seatsBooked} known member(s)` : `${preferredSize} compatible peers`}</strong>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-white border border-[#E3EBE6]">
                <p className="text-ink-muted">Neighborhood Radius</p>
                <p className="font-bold text-ink mt-0.5">
                  {groupType === 'Private' ? 'Private Invitation' : 'Within 3–5 km'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#E3EBE6]">
                <p className="text-ink-muted">Supervised Caretaker</p>
                <p className="font-bold text-primary mt-0.5">
                  {activity?.caretakerName || 'Assigned Certified NGO Caretaker'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 5: Booking Summary */}
      {step === 5 && (
        <div className="space-y-4">
          <div className="ec-card p-5 divide-y divide-[#E8EFEA] text-sm">
            <div className="pb-3 flex justify-between">
              <span className="text-ink-muted">Activity</span>
              <span className="font-bold text-ink">{activity?.title}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-ink-muted">Date & Time</span>
              <span className="font-semibold text-ink">{activity?.date} • {activity?.time}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-ink-muted">Venue</span>
              <span className="font-semibold text-ink">{activity?.venue}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-ink-muted">Participant(s)</span>
              <span className="font-semibold text-ink">
                {activeSenior?.name} {guestProfiles.length > 0 ? `+ ${guestProfiles.length} guest(s)` : ''}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-ink-muted">Price per Seat</span>
              <span className="font-semibold text-ink">{formatCurrency(activity?.price)}</span>
            </div>
            <div className="pt-3 flex justify-between text-base">
              <span className="font-bold text-ink">Total Advance Amount</span>
              <span className="font-bold text-primary text-xl">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Step 6: Review Advance Payment & Cancellation Policy */}
      {step === 6 && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FDF6E7] border border-accent/40 p-5 space-y-2">
            <h4 className="font-bold text-ink flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" /> Advance Payment & Cancellation Policy
            </h4>
            <p className="text-sm text-ink leading-relaxed">{settings.cancellationPolicy}</p>
            <ul className="text-xs text-ink-muted list-disc pl-5 space-y-1 pt-1">
              <li>Advance payment confirms your seat and assigns a verified NGO caretaker & pickup cab.</li>
              <li>Card/UPI credentials are never stored on ElderConnect servers.</li>
            </ul>
          </div>
          <div className="p-4 rounded-2xl bg-primary-50 border border-primary/20 flex items-center justify-between">
            <span className="font-semibold text-ink">Payable Advance Now:</span>
            <span className="text-2xl font-bold text-primary">{formatCurrency(totalAmount)}</span>
          </div>
        </div>
      )}

      {/* Step 7: Simulate Payment */}
      {step === 7 && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#F7F9F6] border border-[#E3EBE6] px-4 py-3 text-xs text-ink-muted">
            <strong>Frontend Payment Demonstration:</strong> Choose any payment mode below. No real money is charged.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
              { id: 'Credit/Debit Card', label: 'Credit / Debit Card', icon: CreditCard },
              { id: 'Net Banking', label: 'Net Banking', icon: Building2 },
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPaymentMode(mode.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    paymentMode === mode.id
                      ? 'border-primary bg-primary-50'
                      : 'border-[#E3EBE6] bg-white'
                  }`}
                >
                  <Icon className="w-5 h-5 text-primary mb-2" />
                  <p className="font-bold text-sm text-ink">{mode.label}</p>
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFailNext}
              onChange={(e) => setSimulateFailNext(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span>Test payment failure & retry flow (demo option)</span>
          </label>

          {paymentError && (
            <div className="rounded-xl bg-danger-light border border-danger/30 p-3.5 flex items-start gap-2.5 text-sm text-danger-dark">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{paymentError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSimulateFailNext(false);
                    handleSimulatePayment(true);
                  }}
                  className="mt-2 text-xs font-bold underline"
                >
                  Retry Payment Now →
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleSimulatePayment(!simulateFailNext)}
            className="ec-btn-primary w-full py-3.5 text-base"
          >
            Simulate Pay {formatCurrency(totalAmount)} via {paymentMode}
          </button>
        </div>
      )}

      {/* Step 8: Display Booking Confirmation */}
      {step === 8 && completedBooking && (
        <div className="text-center space-y-5 py-3">
          <div className="w-16 h-16 rounded-full bg-primary-50 text-primary flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
              Booking Confirmed
            </span>
            <h3 className="text-2xl font-bold text-ink mt-2">
              Hooray! Your Seat is Confirmed
            </h3>
            <p className="text-sm text-ink-muted mt-1">
              Booking ID: <strong>{completedBooking.id}</strong> • Family & NGO Admin notified.
            </p>
          </div>
          <div className="ec-card p-4 bg-[#FAFDFB] text-left text-sm space-y-1.5 max-w-md mx-auto">
            <p><strong>Activity:</strong> {completedBooking.activityTitle}</p>
            <p><strong>Group:</strong> {completedBooking.groupName}</p>
            <p><strong>Amount Paid:</strong> {formatCurrency(completedBooking.amount)} ({completedBooking.paymentMode})</p>
          </div>
          <button type="button" onClick={() => setStep(9)} className="ec-btn-primary">
            Proceed to Generate Receipt →
          </button>
        </div>
      )}

      {/* Step 9: Generate Receipt */}
      {step === 9 && completedBooking && (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-primary bg-[#FAFDFB] p-5 space-y-3 text-sm">
            <div className="flex justify-between items-center border-b border-[#E3EBE6] pb-3">
              <div>
                <p className="font-bold text-primary text-lg">ElderConnect Receipt</p>
                <p className="text-xs text-ink-muted">Receipt No: {completedBooking.receiptId}</p>
              </div>
              <StatusBadge status="Paid" />
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Participant</span>
              <span className="font-semibold">{completedBooking.seniorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Activity</span>
              <span className="font-semibold">{completedBooking.activityTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Schedule</span>
              <span className="font-semibold">{completedBooking.date} • {completedBooking.time}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-[#E3EBE6]">
              <span>Total Paid</span>
              <span className="text-primary">{formatCurrency(completedBooking.amount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={() => downloadReceiptFile(completedBooking, activity, completedBooking.seniorName)}
              className="ec-btn-primary"
            >
              <Download className="w-4 h-4" /> Download Sample Receipt
            </button>
            <button type="button" onClick={onClose} className="ec-btn-secondary">
              Done
            </button>
          </div>
        </div>
      )}

      {/* Navigation Footer for Steps 1-6 */}
      {step < 7 && (
        <div className="mt-8 pt-4 border-t border-[#E8EFEA] flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="ec-btn-secondary py-2.5 px-4 text-sm"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(7, s + 1))}
            className="ec-btn-primary py-2.5 px-6 text-sm"
          >
            Continue →
          </button>
        </div>
      )}
    </Modal>
  );
}
