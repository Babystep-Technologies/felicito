import React from 'react';
import { Check, CircleHelp, X } from 'lucide-react';
import type { RsvpStatus } from '../guestListData';

/** Check for yes, question mark for maybe, cross for no. */
const StatusIcon: React.FC<{ status: RsvpStatus; className?: string }> = ({
  status,
  className = 'h-4 w-4',
}) => {
  const Icon = status === 'going' ? Check : status === 'maybe' ? CircleHelp : X;
  return <Icon className={className} strokeWidth={3} aria-hidden="true" />;
};

export default StatusIcon;
