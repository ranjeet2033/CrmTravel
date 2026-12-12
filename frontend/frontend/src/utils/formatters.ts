/**
 * Shared INR and Date formatters for JUST Tours CRM.
 * Money: INR only, Indian grouping (₹1,00,000.00)
 * Dates: DD-MM-YYYY display, UTC stored, Asia/Kolkata shown
 */

export function formatINR(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return '₹0.00';
  }
  const num = typeof value === 'string' ? Number(value) : value;
  if (!Number.isFinite(num)) {
    return '₹0.00';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(value: string | Date | null | undefined, withTime = false): string {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime
      ? {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }
      : {}),
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const dmy = `${get('day')}-${get('month')}-${get('year')}`;
  if (!withTime) return dmy;
  return `${dmy} ${get('hour')}:${get('minute')} IST`;
}
