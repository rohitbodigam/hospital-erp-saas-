import { cn, getStatusColor } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  label?: string;
}

const statusLabels: Record<string, string> = {
  SCHEDULED: 'Scheduled',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No Show',
  ACTIVE: 'Active',
  ON_HOLD: 'On Hold',
  DISCONTINUED: 'Discontinued',
  PENDING: 'Pending',
  PARTIALLY_PAID: 'Partial',
  PAID: 'Paid',
  A_POS: 'A+', A_NEG: 'A-', B_POS: 'B+', B_NEG: 'B-',
  AB_POS: 'AB+', AB_NEG: 'AB-', O_POS: 'O+', O_NEG: 'O-',
  UNKNOWN: 'Unknown',
};

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={cn('badge', getStatusColor(status))}>
      {label || statusLabels[status] || status}
    </span>
  );
}
