import React from 'react';
import type { ApplicationStatus } from '../../types';
import { Clock, CheckCircle2, XCircle, AlertTriangle, FileEdit } from 'lucide-react';

interface StatusBadgeProps {
  status: ApplicationStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let colorStyles = '';
  let Icon = Clock;

  switch (status) {
    case 'Approved':
      colorStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      Icon = CheckCircle2;
      break;
    case 'Pending Review':
      colorStyles = 'bg-amber-50 text-amber-700 border-amber-200';
      Icon = Clock;
      break;
    case 'Correction Requested':
      colorStyles = 'bg-orange-50 text-orange-700 border-orange-200';
      Icon = AlertTriangle;
      break;
    case 'Rejected':
      colorStyles = 'bg-rose-50 text-rose-700 border-rose-200';
      Icon = XCircle;
      break;
    case 'Draft':
    default:
      colorStyles = 'bg-slate-100 text-slate-700 border-slate-200';
      Icon = FileEdit;
      break;
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  }[size];

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${colorStyles} ${sizeClasses} tracking-tight select-none`}
    >
      <Icon className={iconSizes} />
      <span>{status}</span>
    </span>
  );
};
