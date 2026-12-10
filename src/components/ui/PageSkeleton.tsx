import React from 'react';

/**
 * Placeholder shown only in the content area while a page's code loads.
 * The header, sidebar and footer stay in place, so nothing jumps.
 */
export const PageSkeleton: React.FC<{ variant?: 'console' | 'public' }> = ({ variant = 'console' }) => (
  <div
    className={`animate-pulse ${variant === 'public' ? 'max-w-5xl mx-auto px-4 sm:px-6 py-12' : 'max-w-6xl mx-auto'}`}
    role="status"
    aria-label="Loading page"
  >
    <div className="h-3 w-24 rounded bg-slate-200" />
    <div className="mt-3 h-8 w-72 max-w-full rounded bg-slate-200" />
    <div className="mt-3 h-3 w-96 max-w-full rounded bg-slate-100" />
    <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 rounded-lg bg-white border border-slate-200" />
      ))}
    </div>
    <div className="mt-6 h-64 rounded-lg bg-white border border-slate-200" />
  </div>
);
