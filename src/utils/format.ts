import type { Currency, TransactionStatus } from '../types/payment';

export const formatMoney = (amount: number, currency: Currency) =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency }).format(amount);

export const formatDateTime = (ts: number) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(ts);

export const shortId = (id: string) => id.slice(0, 8);

// Keeps digits and a single decimal point, max two decimals.
export function sanitizeAmount(v: string): string {
  const [whole, ...rest] = v.replace(/[^\d.]/g, '').split('.');
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
}

export const statusLabel: Record<TransactionStatus, string> = {
  processing: 'Processing',
  success: 'Paid',
  failed: 'Failed',
  timeout: 'Timed out',
};
