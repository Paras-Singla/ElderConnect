import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, HeartHandshake, Phone, Mail, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { AccessibilityControls } from '../common/UI';
import { useApp } from '../../context/AppContext';

const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/activities', label: 'Activities' },
  { to: '/contact', label: 'Contact Us' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser } = useApp();
  const navigate = useNavigate();

  const dashboardRoute = currentUser ? `/${currentUser.role}` : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-background text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E3EBE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-primary text-white flex items-center justify-center shadow-xs">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <span className="font-heading font-bold text-xl text-primary tracking-tight block leading-none">
                ElderConnect
              </span>
              <span className="text-[11px] font-medium text-ink-muted">
                Safe Senior Outings & Care
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary'
                      : 'text-ink-muted hover:text-ink hover:bg-[#F1F5F3]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <AccessibilityControls compact />
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate(dashboardRoute)}
                className="ec-btn-primary py-2.5 px-4 text-sm"
              >
                Go to {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)} Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <Link to="/login" className="ec-btn-secondary py-2.5 px-4 text-sm">
                  Login
                </Link>
                <Link to="/register" className="ec-btn-primary py-2.5 px-4 text-sm">
                  Join ElderConnect
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <AccessibilityControls compact />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2.5 rounded-xl border border-[#CBD8D1] text-ink"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E3EBE6] bg-white px-4 py-4 space-y-2">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-xl text-base font-semibold ${
                    isActive ? 'bg-primary-50 text-primary' : 'text-ink hover:bg-[#F7F9F6]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 border-t border-[#E8EFEA] flex flex-col gap-2.5">
              {currentUser ? (
                <Link
                  to={dashboardRoute}
                  onClick={() => setMobileOpen(false)}
                  className="ec-btn-primary w-full justify-center"
                >
                  Open My Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="ec-btn-secondary w-full justify-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="ec-btn-primary w-full justify-center"
                  >
                    Join ElderConnect
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Professional Footer */}
      <footer className="bg-[#1F3A34] text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent text-ink flex items-center justify-center">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <span className="font-heading font-bold text-xl">ElderConnect</span>
            </div>
            <p className="text-sm text-white/80 leading-relaxed">
              Helping senior citizens stay socially active through verified peer groups, compassionate NGO caretakers, door-to-door mobility, and family peace of mind.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-full text-accent-light">
              <ShieldCheck className="w-4 h-4" /> NGO Pilot Platform • Patiala
            </div>
          </div>

          <div>
            <h4 className="font-heading font-bold text-base mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/" className="hover:text-accent transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-accent transition-colors">How It Works</Link></li>
              <li><Link to="/activities" className="hover:text-accent transition-colors">Explore Activities</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-base mb-4">Role Portals</h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/login" className="hover:text-accent transition-colors">Senior Citizen Login</Link></li>
              <li><Link to="/login" className="hover:text-accent transition-colors">Family Member Portal</Link></li>
              <li><Link to="/login" className="hover:text-accent transition-colors">NGO Caretaker Portal</Link></li>
              <li><Link to="/login" className="hover:text-accent transition-colors">Driver Mobility App</Link></li>
              <li><Link to="/login" className="hover:text-accent transition-colors">NGO Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-base mb-4">NGO Care Desk</h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>Sector 4 Community Centre, Model Town, Patiala, Punjab</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-accent shrink-0" />
                <span>+91 1800-120-ELDER (Toll-Free)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-accent shrink-0" />
                <span>care@elderconnect.org</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-white/65">
          © 2026 ElderConnect – Senior Citizen Engagement & Mobility Platform. Frontend Demonstration Build.
        </div>
      </footer>
    </div>
  );
}
