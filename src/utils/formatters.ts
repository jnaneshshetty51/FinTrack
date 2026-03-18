import { format, parseISO } from 'date-fns';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (isoDateString: string): string => {
  return format(parseISO(isoDateString), 'MMM d, yyyy');
};

export const formatShortDate = (isoDateString: string): string => {
  return format(parseISO(isoDateString), 'MMM d');
};

export const formatMonthYear = (year: number, month: number): string => {
  return format(new Date(year, month, 1), 'MMMM yyyy');
};

export const toISODateString = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};
