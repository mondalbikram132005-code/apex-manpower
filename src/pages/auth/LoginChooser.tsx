import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck, Users } from 'lucide-react';
import { BackButton } from '../../components/ui/BackButton';
import { useSettings } from '../../context/SettingsContext';
import { ROLE_INFO, type Portal } from '../../lib/access';
import type { AdminRole } from '../../types';
import { prefetchPath } from '../../app/routes/lazyPages';

/** Remembered on this device only, to pre-select the position next time */
const LAST_ROLE_KEY = 'apex_last_position';
const readLastRole = (): AdminRole | null => {
  try {
    const v = localStorage.getItem(LAST_ROLE_KEY);
    return v && v in ROLE_INFO ? (v as AdminRole) : null;
  } catch {
    return null;
  }
};

const rolesFor = (portal: Portal) => (Object.keys(ROLE_INFO) as AdminRole[]).filter((r) => ROLE_INFO[r].portal === portal);

interface CardProps {
portal: Portal;
title: string;
lead: string;
icon: React.ElementType;
selected: AdminRole | null;
onChoose: (role: AdminRole) => void;
onProceed: (portal: Portal) => void;
}

/** One login type with its selectable positions (top-level so focus is kept while selecting) */
const PortalCard: React.FC<CardProps> = ({ portal, title, lead, icon: Icon, selected, onChoose, onProceed }) => {
  const dark = portal === 'admin';
  const roles = rolesFor(portal);
  const mine = selected && ROLE_INFO[selected].portal === portal ? selected : null;
  const legendId = `positions-${portal}`;

  return (
    <section
      className={`rounded-lg border p-7 flex flex-col transition-colors ${
        dark ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900'
      } ${mine ? (dark ? 'ring-2 ring-brass-500' : 'ring-2 ring-blue-700') : ''}`}
      aria-labelledby={`${portal}-title`}
    >
      <Icon className={`w-6 h-6 ${dark ? 'text-brass-100' : 'text-blue-700'}`} aria-hidden />
      <h2 id={`${portal}-title`} className={`mt-4 text-2xl ${dark ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
      <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{lead}</p>

      <fieldset className="mt-6" aria-labelledby={legendId}>
        <legend id={legendId} className={`text-[11px] uppercase tracking-wider ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          Select your position
        </legend>
        <div className="mt-2 space-y-2" role="radiogroup" aria-labelledby={legendId}>
          {roles.map((r) => {
            const checked = selected === r;
            return (
              <label
                key={r}
                className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                  checked
                    ? dark ? 'border-brass-500 bg-white/10' : 'border-blue-700 bg-blue-50'
                    : dark ? 'border-slate-700 hover:border-slate-500' : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <input
                  type="radio"
                  name="position"
                  value={r}
                  checked={checked}
                  onChange={() => onChoose(r)}
                  className="sr-only peer"
                />
                <span
                  aria-hidden
                  className={`mt-0.5 w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center peer-focus-visible:ring-2 ${
                    dark ? 'peer-focus-visible:ring-brass-500' : 'peer-focus-visible:ring-blue-600'
                  } ${checked ? (dark ? 'border-brass-500 bg-brass-500' : 'border-blue-700 bg-blue-700') : dark ? 'border-slate-500' : 'border-slate-400'}`}
                >
                  {checked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{ROLE_INFO[r].label}</span>
                  <span className={`block text-[12px] leading-snug ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{ROLE_INFO[r].summary}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={() => onProceed(portal)}
        disabled={!mine}
        className={`mt-6 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
          dark
            ? 'bg-white text-slate-900 hover:bg-slate-100 disabled:bg-white/10 disabled:text-slate-500'
            : 'bg-blue-700 text-white hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-400'
        }`}
      >
        {mine ? <>Continue as {ROLE_INFO[mine].label}</> : 'Select a position to continue'}
        {mine && <ArrowRight className="w-4 h-4" aria-hidden />}
      </button>
    </section>
  );
};

/**
 * Sign-in chooser: 1) choose Administrator or Staff, 2) select your position, 3) continue to login.
 */
export const LoginChooser: React.FC = () => {
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<AdminRole | null>(readLastRole);

  const choose = (role: AdminRole) => {
    setSelected(role);
    prefetchPath(`/${ROLE_INFO[role].portal}/login`);
  };

  const proceed = (portal: Portal) => {
    if (!selected || ROLE_INFO[selected].portal !== portal) return;
    try {
      localStorage.setItem(LAST_ROLE_KEY, selected);
    } catch {
      /* not essential */
    }
    navigate(`/${portal}/login?role=${selected}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <BackButton fallback="/" label="Website" className="-ml-1.5 mb-6" />
      <p className="eyebrow">{settings.companyName}</p>
      <h1 className="mt-3 text-3xl sm:text-4xl">Sign in to your workspace</h1>
      <ol className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600" aria-label="Steps">
        <li><span className="font-semibold text-slate-900">1.</span> Choose Administrator or Staff</li>
        <li><span className="font-semibold text-slate-900">2.</span> Select your position</li>
        <li><span className="font-semibold text-slate-900">3.</span> Continue and enter your password</li>
      </ol>
      <p className="mt-3 text-sm text-slate-600 max-w-xl">
        Candidates do not need to sign in: they can{' '}
        <Link to="/register" className="text-blue-700 underline underline-offset-4">register</Link> or{' '}
        <Link to="/status" className="text-blue-700 underline underline-offset-4">check their status</Link> directly.
      </p>

      <div className="mt-10 grid md:grid-cols-2 gap-5 items-start">
        <PortalCard
          selected={selected}
          onChoose={choose}
          onProceed={proceed}
          portal="admin"
          icon={ShieldCheck}
          title="Administrator Login"
          lead="Admin Console: company-wide dashboard, staff accounts, agreement publishing, settings and full audit log."
        />
        <PortalCard
          selected={selected}
          onChoose={choose}
          onProceed={proceed}
          portal="staff"
          icon={Users}
          title="Staff Login"
          lead="Staff Workspace: your work queue, application reviews, document checks, corrections and assigned requests."
        />
      </div>
    </div>
  );
};
