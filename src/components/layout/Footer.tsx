import React from 'react';
import { Globe, Mail, Phone, MapPin, Award, CheckCircle } from 'lucide-react';
import { Monogram } from './Navbar';
import { useSettings } from '../../context/SettingsContext';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  const { settings } = useSettings();

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company branding */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-3 text-white font-serif font-semibold text-base">
              <Monogram name={settings.companyName || 'Apex Global'} className="w-9 h-9 rounded-md text-[13px]" />
              <span>{settings.companyName}</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              {settings.businessMode === 'domestic'
                ? 'Employee onboarding, statutory compliance (PF, ESI, TDS) and digital signature management.'
                : 'Licensed overseas recruitment, emigration compliance, candidate documentation and digital signature management.'}
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 text-slate-300 border border-slate-800 text-[11px]">
              <Award className="w-3.5 h-3.5 text-blue-400" />
              <span>{settings.businessMode === 'domestic' ? `CIN: ${settings.cin}` : `RA Licence: ${settings.licenseNumber}`}</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-slate-200 font-semibold uppercase tracking-wider text-xs mb-3">
              Candidate Services
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/register" className="hover:text-blue-400 transition-colors">
                  New Employee Registration
                </Link>
              </li>
              <li>
                <Link to="/status" className="hover:text-blue-400 transition-colors">
                  Application Status Verification
                </Link>
              </li>
              <li>
                <Link to="/compliance" className="hover:text-blue-400 transition-colors">
                  Compliance Agreement Terms
                </Link>
              </li>
              <li>
                <span className="text-slate-500">Overseas Pre-Deployment Checklist</span>
              </li>
            </ul>
          </div>

          {/* Legal Compliance */}
          <div>
            <h4 className="text-slate-200 font-semibold uppercase tracking-wider text-xs mb-3">
              Compliance &amp; Governance
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                <span>Zero Recruitment Fee Policy</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                <span>Legally Binding Electronic Signatures</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                <span>Data Protection &amp; PII Safeguards</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-400" />
                <span>English-Only Official Documentation</span>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-slate-200 font-semibold uppercase tracking-wider text-xs mb-3">
              Corporate Headquarters
            </h4>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span>{settings.contactPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span>{settings.contactEmail}</span>
              </div>
              <div className="pt-2">
                <Link
                  to="/login"
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-medium underline underline-offset-4"
                >
                  Staff &amp; administrator sign in &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-10 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {settings.companyName}. All rights reserved. English-Only Official System.
          </p>
          <div className="flex items-center gap-4">
            <span>Security Audited</span>
            <span>&bull;</span>
            <span>DPDP Act Aligned</span>
            <span>&bull;</span>
            <span>Digital Signature Compliant</span>
          </div>
        </div>

        {/* Design & development credit */}
        <div className="mt-6 pt-5 border-t border-slate-900 text-center text-[11px] text-slate-500 tracking-wide">
          Designed &amp; Developed by{' '}
          <span className="font-serif font-semibold text-slate-300">Dreamers and Achievers</span>
          <span className="mx-2" aria-hidden>
            &middot;
          </span>
          &copy; {new Date().getFullYear()} All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};
