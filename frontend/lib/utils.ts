import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date | undefined, options?: Intl.DateTimeFormatOptions): string {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', options || { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(date: string | Date | undefined): string {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

export function formatCurrency(amount: number | string | undefined): string {
  if (amount === undefined || amount === null) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(Number(amount));
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    SCHEDULED: 'badge-blue',
    CONFIRMED: 'badge-green',
    IN_PROGRESS: 'badge-yellow',
    COMPLETED: 'badge-gray',
    CANCELLED: 'badge-red',
    NO_SHOW: 'badge-red',
    ACTIVE: 'badge-green',
    ON_HOLD: 'badge-yellow',
    DISCONTINUED: 'badge-red',
    PENDING: 'badge-yellow',
    PARTIALLY_PAID: 'badge-blue',
    PAID: 'badge-green',
  };
  return map[status] || 'badge-gray';
}

export function getAgeFromDOB(dob: string | Date | undefined): string {
  if (!dob) return 'N/A';
  const birth = new Date(dob);
  const now = new Date();
  const years = now.getFullYear() - birth.getFullYear();
  const months = now.getMonth() - birth.getMonth();
  if (months < 0 || (months === 0 && now.getDate() < birth.getDate())) {
    return `${years - 1} yrs`;
  }
  return `${years} yrs`;
}
