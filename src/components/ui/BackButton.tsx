import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import { canGoBackInApp } from '../../app/routes/navDepth';

export { canGoBackInApp };

interface BackButtonProps {
  /** Where to go when there is no earlier page in this tab (opened directly, new tab, bookmark) */
  fallback: string;
  /** Text after the arrow, e.g. "Candidates". Omit for an icon-only button. */
  label?: string;
  /** "light" for pale backgrounds (default), "dark" for ink backgrounds */
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Back control used on every page.
 *
 * It goes back in history when the person came from another page of the site,
 * so filters, search, page number and scroll position are restored exactly.
 * Otherwise it goes to the logical parent page (`fallback`).
 */
export const BackButton: React.FC<BackButtonProps> = ({ fallback, label, tone = 'light', className = '' }) => {
  const navigate = useNavigate();
  const goBack = () => (canGoBackInApp() ? navigate(-1) : navigate(fallback));
  const colours =
    tone === 'dark'
      ? 'text-slate-300 hover:text-white hover:bg-white/10 focus-visible:ring-white/40'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:ring-blue-600/40';

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label={label ? `Back to ${label}` : 'Go back'}
      title={label ? `Back to ${label} (Alt + ←)` : 'Go back (Alt + ←)'}
      className={`inline-flex items-center gap-1.5 h-8 rounded-md text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 ${
        label ? 'pl-1.5 pr-2.5' : 'w-8 justify-center'
      } ${colours} ${className}`}
    >
      <ArrowLeft className="w-4 h-4 flex-shrink-0" aria-hidden />
      {label && <span>{label}</span>}
    </button>
  );
};
