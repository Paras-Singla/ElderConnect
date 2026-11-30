import React, { useState } from 'react';
import { Save, RotateCcw, ShieldCheck, KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function AdminSettings() {
  const { settings, setSettings, showToast, resetDemoData, currentUser, changePassword } = useApp();
  const [form, setForm] = useState({ ...settings });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSettings(form);
    showToast('Platform configuration saved.');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (!currentPassword) {
      setPwdError('Current password is required.');
      return;
    }
    if (newPassword.length < 8) {
      setPwdError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('New passwords do not match.');
      return;
    }

    setPwdLoading(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.ok) {
        setPwdSuccess('Your password has been updated successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPwdError(res.error || 'Failed to update password.');
      }
    } catch (err) {
      setPwdError(err.message || 'An error occurred.');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Administrator Profile & Security */}
      <div className="ec-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-xl text-ink">Administrator Security & Credentials</h2>
            <p className="text-xs text-ink-muted">
              Manage your personal administrative credentials, password, and session access.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background border border-secondary-light/30 flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary text-white font-bold flex items-center justify-center text-sm">
              {(currentUser?.name || 'AD').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-sm text-ink">{currentUser?.name || 'Administrator'}</p>
              <p className="text-xs text-ink-muted">{currentUser?.email || 'admin@elderconnect.in'}</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
            System Administrator
          </span>
        </div>

        {/* Change Password Form */}
        <form onSubmit={handlePasswordChange} className="space-y-4 pt-2 border-t border-[#E8EFEA]">
          <h3 className="font-semibold text-sm text-ink flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-primary" /> Change Admin Password
          </h3>

          {pwdError && (
            <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{pwdError}</span>
            </div>
          )}

          {pwdSuccess && (
            <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-success-dark text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{pwdSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="ec-label text-xs">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  required
                  className="ec-input pr-9 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-light"
                  tabIndex={-1}
                >
                  {showCurrent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="ec-label text-xs">New Password</label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  required
                  minLength={8}
                  className="ec-input pr-9 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-light"
                  tabIndex={-1}
                >
                  {showNew ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="ec-label text-xs">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                  minLength={8}
                  className="ec-input pr-9 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-light"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={pwdLoading}
              className="ec-btn-primary text-xs py-2 px-4 shadow-sm"
            >
              {pwdLoading ? 'Updating Password...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Platform & Pilot Configuration</h2>
        <p className="text-sm text-ink-muted">
          Configure pilot city, peer-matching radius, group size limits, and cancellation policy.
        </p>
      </div>

      <form onSubmit={handleSave} className="ec-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="ec-label">Pilot City</label>
            <input
              type="text"
              value={form.pilotCity}
              onChange={(e) => setForm({ ...form, pilotCity: e.target.value })}
              className="ec-input"
            />
          </div>
          <div>
            <label className="ec-label">Peer Matching Distance Range</label>
            <input
              type="text"
              value={form.matchingDistanceKm}
              onChange={(e) => setForm({ ...form, matchingDistanceKm: e.target.value })}
              className="ec-input"
            />
          </div>
          <div>
            <label className="ec-label">Minimum Group Size</label>
            <input
              type="number"
              value={form.minGroupSize}
              onChange={(e) => setForm({ ...form, minGroupSize: Number(e.target.value) })}
              className="ec-input"
            />
          </div>
          <div>
            <label className="ec-label">Maximum Group Size</label>
            <input
              type="number"
              value={form.maxGroupSize}
              onChange={(e) => setForm({ ...form, maxGroupSize: Number(e.target.value) })}
              className="ec-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="ec-label">Cancellation & Refund Policy</label>
            <textarea
              rows={3}
              value={form.cancellationPolicy}
              onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })}
              className="ec-input"
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 pt-2">
          <button type="button" onClick={resetDemoData} className="ec-btn-secondary text-sm">
            <RotateCcw className="w-4 h-4" /> Reset All Demo Data
          </button>
          <button type="submit" className="ec-btn-primary text-sm">
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
