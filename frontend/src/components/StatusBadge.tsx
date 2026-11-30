import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, Square, XCircle } from 'lucide-react';
import { statusLabel, statusToneName } from '../lib/format';

const ICON = { success: CheckCircle2, warning: AlertTriangle, danger: XCircle, neutral: Info, info: Loader2 } as const;

export const StatusBadge: React.FC<{ status?: string | null; className?: string; title?: string }> = ({ status, className = '', title }) => {
  const tone = statusToneName(status);
  const spin = status === 'running' || status === 'fetching';
  const Icon = spin ? Loader2 : status === 'stopping' ? Square : ICON[tone];
  return (
    <span className={`badge tone-${tone} ${className}`} title={title}>
      <Icon className={`ic ${spin ? 'spin' : ''}`} />
      {statusLabel(status)}
    </span>
  );
};

export default StatusBadge;
