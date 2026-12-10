import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { to: '/register', label: 'Registration' },
  { to: '/status', label: 'Application status' },
  { to: '/compliance', label: 'Compliance terms' },
];

/** Two-letter serif monogram built from the company name */
export const Monogram: React.FC<{ name: string; className?: string }> = ({ name, className = '' }) => {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <span
      className={`inline-flex items-center justify-center bg-blue-800 text-white font-serif font-semibold tracking-wide ${className}`}
      aria-hidden
    >
      {letters || 'AG'}
    </span>
  );
};

export const Navbar: React.FC = () => {
  const { settings } = useSettings();
  const { isAuthenticated, portal } = useAuth();
  const workspace = portal === 'staff' ? '/staff' : '/admin';
  const workspaceName = portal === 'staff' ? 'Staff Workspace' : 'Admin Console';
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const company = settings.companyName || 'Apex Global Manpower';

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-50/95 backdrop-blur-sm border-b border-slate-200">
      {/* Utility strip */}
      <div className="bg-slate-900 text-slate-300 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
          <span className="truncate">
            {settings.businessMode === 'domestic'
              ? <>CIN {settings.cin} &middot; GSTIN {settings.gstin}</>
              : <>Licensed overseas employment agency &middot; Licence No. {settings.licenseNumber}</>}
          </span>
          <span className="hidden sm:inline text-slate-400">
            {settings.businessMode === 'domestic' ? 'Employee onboarding portal' : 'All official documents issued in English'}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[72px]">
          <Link to="/" className="flex items-center gap-3 min-w-0 mr-6">
            <Monogram name={company} className="w-10 h-10 rounded-md text-[15px] flex-shrink-0" />
            <div className="min-w-0 leading-tight">
              <span className="block font-serif text-[17px] font-semibold text-slate-900 truncate">{company}</span>
              <span className="block text-[11px] text-slate-500 truncate">
                {settings.businessMode === 'domestic' ? 'Employee onboarding & compliance' : 'Overseas recruitment & compliance'}
              </span>
            </div>
          </Link>

          {/* Desktop */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 whitespace-nowrap flex-shrink-0">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`relative py-2 text-[13px] font-medium transition-colors ${
                  isActive(l.to) ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l.label}
                <span
                  className={`absolute left-0 right-0 -bottom-[1px] h-[2px] bg-blue-700 transition-opacity ${
                    isActive(l.to) ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </Link>
            ))}

            <span className="h-5 w-px bg-slate-300" />

            {isAuthenticated ? (
              <Link
                to={workspace}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-blue-700 hover:text-blue-900"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                {workspaceName}
              </Link>
            ) : (
              <Link to="/login" className="text-[13px] font-medium text-slate-600 hover:text-slate-900">
                Staff sign in
              </Link>
            )}

            <Link
              to="/register"
              className="hidden xl:inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-[13px] font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-colors"
            >
              Start registration
              <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 -mr-2 rounded-md text-slate-700 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden pb-4 border-t border-slate-200">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between py-3 border-b border-slate-200 text-sm ${
                  isActive(l.to) ? 'text-blue-800 font-semibold' : 'text-slate-700'
                }`}
              >
                {l.label}
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            ))}
            <Link
              to={isAuthenticated ? workspace : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-3 text-sm text-slate-700"
            >
              {isAuthenticated ? workspaceName : 'Staff sign in'}
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
