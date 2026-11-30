import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ProtectedRoute({ allowedRole, children }) {
  const { currentUser, isAuthenticated } = useApp();

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="ec-card p-8 max-w-md text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-danger-light text-danger flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="font-heading font-bold text-2xl text-ink">Role Access Guard</h2>
          <p className="text-sm text-ink-muted">
            You are currently signed in as <strong className="capitalize">{currentUser.role}</strong>. This route is restricted to the <strong className="capitalize">{allowedRole}</strong> role.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to={`/${currentUser.role}`} className="ec-btn-primary text-sm">
              Return to My Dashboard
            </Link>
            <Link to="/login" className="ec-btn-secondary text-sm">
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
