import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import type { BusinessMode } from '../../types';
import { COPY } from './landingCopy';

/** A static specimen of the record a candidate or new joiner ends up with. */
const SpecimenRecord: React.FC<{ company: string; idLine: string; spec: (typeof COPY)['overseas']['specimen'] }> = ({ company, idLine, spec }) => (
  <figure className="relative">
    <div className="paper-sheet relative border border-slate-300 rounded-sm shadow-[0_1px_0_#e2ddd1,0_24px_48px_-24px_rgba(29,28,25,0.35)] px-7 py-7 sm:px-9 sm:py-8">
      <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-slate-900">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{company}</p>
          <p className="font-serif text-lg text-slate-900 mt-0.5">{spec.title}</p>
        </div>
        <p className="font-mono text-[10px] text-slate-500 text-right leading-relaxed">
          {spec.ref}
          <br />
          {idLine}
        </p>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[12px]">
        {spec.rows.map(([k, v]) => (
          <div key={k} className="border-b border-dotted border-slate-400 pb-1">
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-slate-500">{k}</dt>
            <dd className="font-mono text-slate-900 mt-0.5">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-7 grid grid-cols-2 gap-6 items-end">
        <div>
          <svg viewBox="0 0 200 48" className="w-40 h-10 text-blue-900" aria-hidden>
            <path
              d="M6 34c10-18 18-22 22-12s-6 16 2 10 14-24 20-16-4 18 6 12 10-14 16-10 2 12 10 8 12-12 20-8 6 6 14 2 20-6 30-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="border-t border-slate-900 pt-1 text-[9.5px] uppercase tracking-[0.12em] text-slate-500">{spec.signer}</div>
        </div>
        <div>
          <p className="font-mono text-[12px] text-slate-900 pb-1">14 Nov 2026, 10:42</p>
          <div className="border-t border-slate-900 pt-1 text-[9.5px] uppercase tracking-[0.12em] text-slate-500">
            Signed &amp; time-stamped
          </div>
        </div>
      </div>

      {/* Brass approval seal */}
      <div
        className="absolute -right-4 -bottom-5 sm:-right-6 w-[92px] h-[92px] rounded-full border-2 border-brass-500 text-brass-600 flex items-center justify-center rotate-[-12deg] bg-[#fffdf8]"
        aria-hidden
      >
        <div className="w-[78px] h-[78px] rounded-full border border-brass-500 flex flex-col items-center justify-center text-center leading-none">
          <span className="text-[7.5px] tracking-[0.2em] uppercase">Verified</span>
          <span className="font-serif text-[15px] font-semibold my-1">APPROVED</span>
          <span className="text-[7.5px] tracking-[0.2em] uppercase">{spec.seal}</span>
        </div>
      </div>
    </div>
    <figcaption className="mt-4 text-[11px] text-slate-500">
      Sample record. Every submission is stored with the exact agreement version and a time-stamped signature.
    </figcaption>
  </figure>
);

export const LandingPage: React.FC = () => {
  const { settings } = useSettings();
  const company = settings.companyName || 'Apex Global Manpower';
  const mode: BusinessMode = settings.businessMode ?? 'overseas';
  const c = COPY[mode];
  const idLine = mode === 'domestic' ? `CIN ${settings.cin ?? ''}` : `LIC ${settings.licenseNumber}`;

  return (
    <div className="text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 grid lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow">{c.eyebrow}</p>
            <h1 className="mt-4 text-[2.4rem] sm:text-5xl lg:text-[3.5rem] leading-[1.06] text-slate-900">{c.headline}</h1>
            <p className="mt-6 text-[16px] leading-relaxed text-slate-600 max-w-xl">{c.lead}</p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-colors"
              >
                {c.cta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/status"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md text-sm font-semibold text-slate-900 border border-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
              >
                Check status
              </Link>
            </div>

            <dl className="mt-12 grid grid-cols-3 border-t border-slate-300">
              {c.facts.map(([k, v], i) => (
                <div key={k} className={`pt-4 pr-4 ${i > 0 ? 'pl-4 border-l border-slate-300' : ''}`}>
                  <dt className="font-serif text-[17px] sm:text-xl text-slate-900">{k}</dt>
                  <dd className="text-[12px] text-slate-500 mt-1 leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <SpecimenRecord company={company} idLine={idLine} spec={c.specimen} />
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">The process</p>
            <h2 className="mt-3 text-3xl sm:text-[2.2rem] leading-tight">How it works</h2>
          </div>
          <p className="lg:col-span-6 lg:col-start-7 text-[15px] text-slate-600 leading-relaxed self-end">{c.processLead}</p>
        </div>

        <ol className="grid sm:grid-cols-2 lg:grid-cols-6 border-t-2 border-slate-900">
          {c.steps.map((s, i) => (
            <li
              key={s.title}
              className={`pt-6 pb-8 pr-5 border-b border-slate-200 lg:border-b-0 ${i > 0 ? 'lg:pl-5 lg:border-l lg:border-slate-200' : ''}`}
            >
              <span className="font-serif text-[2.6rem] leading-none text-blue-700">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-5 text-[15px] font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-[13px] text-slate-600 leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Two audiences */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2">
          <div className="py-14 md:pr-12">
            <p className="eyebrow">{mode === 'domestic' ? 'For new joiners' : 'For candidates'}</p>
            <h2 className="mt-3 text-2xl">{c.candidates.heading}</h2>
            <p className="mt-3 text-[14px] text-slate-600 leading-relaxed max-w-md">{c.candidates.body}</p>
            <Link
              to="/status"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-[6px] decoration-1"
            >
              Check my status <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="py-14 md:pl-12 border-t md:border-t-0 md:border-l border-slate-200">
            <p className="eyebrow">{mode === 'domestic' ? 'For HR & admin staff' : 'For agency staff'}</p>
            <h2 className="mt-3 text-2xl">{c.staff.heading}</h2>
            <p className="mt-3 text-[14px] text-slate-600 leading-relaxed max-w-md">{c.staff.body}</p>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-[6px] decoration-1"
            >
              Staff &amp; administrator sign in <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Commitment */}
      <section className="bg-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brass-100">Our commitment</p>
            <h2 className="mt-4 text-3xl sm:text-[2.4rem] leading-[1.15] text-white">{c.commitment.heading}</h2>
            <p className="mt-5 text-[14px] text-blue-100/80 leading-relaxed max-w-2xl">{c.commitment.body}</p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-stretch">
            <Link
              to="/compliance"
              className="inline-flex items-center justify-between gap-3 px-5 py-3.5 rounded-md text-sm font-semibold bg-white text-blue-900 hover:bg-slate-100 transition-colors"
            >
              {mode === 'domestic' ? 'Read the appointment terms' : 'Read the current agreement'} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/status"
              className="inline-flex items-center justify-between gap-3 px-5 py-3.5 rounded-md text-sm font-semibold border border-white/40 text-white hover:bg-white/10 transition-colors"
            >
              Check my status <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
