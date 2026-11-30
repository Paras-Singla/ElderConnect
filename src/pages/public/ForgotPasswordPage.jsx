import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';

export function ForgotPasswordPage() {
  const { showToast } = useApp();
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('123456');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setIsLoading(true);
    setError('');

    try {
      const res = await authService.forgotPassword(identifier.trim());
      showToast(res.message || 'Password reset OTP sent to your registered contact.', 'info');
      setStep(2);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not verify account. Please check the email/mobile number.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await authService.resetPassword(identifier.trim(), otp.trim(), newPassword);
      showToast(res.message || 'Password updated successfully. You can now sign in.', 'success');
      setStep(3);
    } catch (err) {
      const msg = err.response?.data?.message || 'Password reset failed. Invalid or expired OTP.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="ec-card p-8 space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary flex items-center justify-center">
          <KeyRound className="w-6 h-6" />
        </div>
        <div>
          <span className="text-xs font-bold text-primary bg-primary-50 px-2.5 py-0.5 rounded-full">
            Account Recovery
          </span>
          <h1 className="font-heading font-bold text-2xl text-ink mt-1">Reset Your Password</h1>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-danger-50 border border-danger/30 text-xs text-danger-dark font-medium">
            {error}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <p className="text-sm text-ink-muted leading-relaxed">
              Enter your registered mobile number or email address to receive a secure verification code.
            </p>
            <div>
              <label className="ec-label">Registered Email or Mobile</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="ec-input"
                placeholder="senior@elderconnect.org or 9876543210"
              />
            </div>
            <button type="submit" disabled={isLoading} className="ec-btn-primary w-full">
              {isLoading ? 'Verifying Account...' : 'Send Recovery OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset} className="space-y-4">
            <p className="text-sm text-ink-muted leading-relaxed">
              Enter the verification code sent to your contact and set your new password. (Demo bypass code: <strong>123456</strong>)
            </p>
            <div>
              <label className="ec-label">6-Digit Verification Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="ec-input text-center font-bold tracking-widest text-lg"
              />
            </div>
            <div>
              <label className="ec-label">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="ec-input"
                placeholder="Minimum 6 characters"
              />
            </div>
            <button type="submit" disabled={isLoading} className="ec-btn-primary w-full">
              {isLoading ? 'Updating Password...' : 'Save New Password & Continue'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="text-center space-y-4 py-3">
            <div className="w-14 h-14 rounded-full bg-primary-50 text-primary flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-ink text-lg">Password Updated Successfully</h3>
              <p className="text-sm text-ink-muted mt-1">Your account credentials have been securely updated.</p>
            </div>
            <Link to="/login" className="ec-btn-primary w-full inline-block">
              Return to Sign In
            </Link>
          </div>
        )}

        <div className="pt-2 border-t border-ink-border">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
