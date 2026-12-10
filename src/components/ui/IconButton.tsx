import React from 'react';

/** Keyboard key label, e.g. <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> */
export const Kbd: React.FC<{ children: React.ReactNode; tone?: 'light' | 'dark' }> = ({ children, tone = 'light' }) => (
  <kbd
    className={`inline-flex items-center justify-center min-w-[1.35rem] h-5 px-1 rounded border text-[10.5px] font-mono font-medium leading-none ${
      tone === 'dark' ? 'border-white/20 bg-white/10 text-slate-200' : 'border-slate-300 bg-white text-slate-600 shadow-[0_1px_0_#ccc5b5]'
    }`}
  >
    {children}
  </kbd>
);

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
export const MOD_KEY = isMac ? '⌘' : 'Ctrl';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name, also shown as the tooltip */
  label: string;
  icon: React.ElementType;
  /** Optional shortcut shown in the tooltip, e.g. "?" */
  shortcut?: string;
}

/**
 * Icon-only button. Always has an accessible name and a tooltip, a 32px hit
 * area and a visible focus ring, so icons stay consistent across the site.
 */
export const IconButton: React.FC<IconButtonProps> = ({ label, icon: Icon, shortcut, className = '', ...rest }) => (
  <button
    type="button"
    aria-label={label}
    title={shortcut ? `${label} (${shortcut})` : label}
    className={`inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 ${className}`}
    {...rest}
  >
    <Icon className="w-4 h-4" aria-hidden />
  </button>
);
