import React from 'react';
import {
  formatMilestoneStatus,
  formatProjectStatus,
  formatTicketStatus,
} from '../utils/format';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface StatusBadgeProps {
  value: string;
  label?: string;
}

function getTone(value: string): BadgeTone {
  switch (value) {
    case 'Paid':
    case 'Completed':
    case 'Resolved':
    case 'Approved':
      return 'success';
    case 'Pending':
    case 'InReview':
    case 'AwaitingApproval':
    case 'Medium':
      return 'warning';
    case 'Overdue':
    case 'High':
      return 'danger';
    case 'InProgress':
    case 'Open':
      return 'info';
    case 'Low':
    default:
      return 'neutral';
  }
}

function formatLabel(value: string): string {
  if (value === 'InProgress' || value === 'InReview') return formatProjectStatus(value);
  if (value === 'AwaitingApproval') return formatMilestoneStatus(value);
  return formatTicketStatus(value);
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ value, label }) => {
  const tone = getTone(value);
  return (
    <span className={`badge badge-${tone}`}>
      <span className="badge-dot" aria-hidden="true" />
      {label ?? formatLabel(value)}
    </span>
  );
};
