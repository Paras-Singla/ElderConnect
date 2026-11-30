import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  KeyRound,
  AlertCircle,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('Please enter your registered email address or mobile number.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(identifier.trim(), password);
      if (!res.ok) {
        setError(res.error || 'Authentication failed. Please verify your credentials.');
        setLoading(false);
        return;
      }
      navigate(`/${res.user.role}`);
    } catch (err) {
      setError('Unable to connect to authentication service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="w-full max-w-md ec-card p-6 sm:p-9 space-y-6 shadow-lg border border-[#E3EBE6]">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
            Secure Account Sign In
          </span>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-ink">
            Welcome to ElderConnect
          </h1>
          <p className="text-sm text-ink-muted">
            Enter your credentials to access your personalized portal.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-danger-light border border-danger/30 p-3.5 flex items-start gap-2.5 text-sm text-danger-dark">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="ec-label" htmlFor="login-identifier">Email or 10-Digit Mobile Number</label>
            <input
              id="login-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="ec-input"
              placeholder="e.g. yourname@example.com or 9814012345"
              autoComplete="username"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="ec-label mb-0" htmlFor="login-password">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ec-input"
                placeholder="Enter your account password"
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ec-btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in...
              </span>
            ) : (
              <>
                Sign In <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E8EFEA] text-center space-y-2">
          <p className="text-sm text-ink-muted">
            Don’t have an ElderConnect account yet?
          </p>
          <Link to="/register" className="font-bold text-primary hover:underline inline-flex items-center gap-1 text-sm">
            Register a New Account →
          </Link>
        </div>

        <div className="rounded-xl bg-[#F7F9F6] p-3 text-xs text-ink-muted text-center flex items-center justify-center gap-1.5 border border-[#E3EBE6]">
          <Lock className="w-3.5 h-3.5 text-primary" />
          <span>Protected with 256-bit SSL encryption & Role-Based Access Control</span>
        </div>
      </div>
    </div>
  );
}
