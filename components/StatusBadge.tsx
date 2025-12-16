import React from 'react';
import { RequestStatus } from '../types';
import { CheckCircle2, Hourglass, XCircle, Activity, HelpCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: RequestStatus;
  size?: 'sm' | 'md' | 'lg';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let styles = '';
  let iconColor = '';
  let Icon = HelpCircle;

  switch (status) {
    case RequestStatus.APPROVED:
      styles = 'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-800 border-emerald-200 shadow-sm shadow-emerald-100';
      iconColor = 'text-emerald-600';
      Icon = CheckCircle2;
      break;
    case RequestStatus.IN_PROGRESS:
      styles = 'bg-gradient-to-br from-blue-50 to-blue-100 text-blue-800 border-blue-200 shadow-sm shadow-blue-100';
      iconColor = 'text-blue-600';
      Icon = Activity;
      break;
    case RequestStatus.PENDING:
      styles = 'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-800 border-amber-200 shadow-sm shadow-amber-100';
      iconColor = 'text-amber-600';
      Icon = Hourglass;
      break;
    case RequestStatus.REJECTED:
      styles = 'bg-gradient-to-br from-rose-50 to-rose-100 text-rose-800 border-rose-200 shadow-sm shadow-rose-100';
      iconColor = 'text-rose-600';
      Icon = XCircle;
      break;
    default:
      styles = 'bg-slate-100 text-slate-700 border-slate-200';
      iconColor = 'text-slate-500';
      Icon = HelpCircle;
  }

  // Size styling configuration
  const sizeConfig = {
    sm: {
        container: 'px-2 py-0.5 text-xs rounded-md',
        icon: 'w-3 h-3 mr-1'
    },
    md: {
        container: 'px-3 py-1 text-sm rounded-full',
        icon: 'w-3.5 h-3.5 mr-1.5'
    },
    lg: {
        container: 'px-4 py-1.5 text-base rounded-full',
        icon: 'w-4 h-4 mr-2'
    }
  };

  const config = sizeConfig[size];

  return (
    <span 
      className={`inline-flex items-center font-semibold border ${styles} ${config.container} transition-all duration-200 hover:brightness-95 select-none`}
      role="status"
      aria-label={status}
    >
      <Icon className={`${config.icon} ${iconColor}`} strokeWidth={2.5} />
      {status}
    </span>
  );
};

export default StatusBadge;