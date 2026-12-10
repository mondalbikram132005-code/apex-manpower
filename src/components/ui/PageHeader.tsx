import React from 'react';
import { BackButton } from './BackButton';

interface PageHeaderProps {
  title: React.ReactNode;
  /** Small label above the title (section or context) */
  eyebrow?: React.ReactNode;
  description?: React.ReactNode;
  /** Shows a Back control above the title; `to` is used when there is no history */
  back?: { to: string; label: string };
  /** Buttons on the right (primary action last) */
  actions?: React.ReactNode;
  /** Extra content under the title, e.g. status badges */
  meta?: React.ReactNode;
}

/**
 * The one header layout for every console and public page:
 *   [← Back to …]
 *   EYEBROW
 *   Title                                   [actions]
 *   Description / meta
 */
export const PageHeader: React.FC<PageHeaderProps> = ({ title, eyebrow, description, back, actions, meta }) => (
  <header className="mb-6">
    {back && <BackButton fallback={back.to} label={back.label} className="-ml-1.5 mb-3" />}
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="text-[1.75rem] sm:text-3xl leading-tight text-slate-900 break-words">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">{description}</p>}
        {meta && <div className="mt-2 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:justify-end flex-shrink-0">{actions}</div>}
    </div>
  </header>
);
