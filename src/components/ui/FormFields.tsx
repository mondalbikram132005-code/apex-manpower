import React from 'react';

/** Shared input styling; red border when the field has an error */
export const inputClass = (error?: string, disabled?: boolean) =>
  `w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition ${
    error ? 'border-rose-300 bg-rose-50/30' : 'border-slate-300'
  } ${disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''}`;

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

/** Label + control + hint/error, consistent across the registration form */
export const Field: React.FC<FieldProps> = ({ label, htmlFor, required, optional, hint, error, className = '', children }) => (
  <div className={className}>
    <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-700 mb-1.5">
      {label} {required && <span className="text-rose-500">*</span>}
      {optional && <span className="text-slate-400 font-normal">(Optional)</span>}
    </label>
    {children}
    {error ? (
      <p className="mt-1 text-xs text-rose-600">{error}</p>
    ) : (
      hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
    )}
  </div>
);

/** Section heading inside a step */
export const SubHeading: React.FC<{ children: React.ReactNode; note?: string }> = ({ children, note }) => (
  <div className="sm:col-span-2 pt-2 border-t border-slate-100 first:border-t-0 first:pt-0">
    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{children}</h3>
    {note && <p className="text-[11px] text-slate-500 mt-1">{note}</p>}
  </div>
);
