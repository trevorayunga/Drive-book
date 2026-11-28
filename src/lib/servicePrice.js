export const PRICE_UNITS = ['per trip', 'per day', 'per hour', 'per event'];

// What customers see. `override` is the admin's saved price, if any.
export function formatServicePrice(override, fallback) {
  if (!override) return fallback;
  if (override.amount == null) return 'Quote on request';
  return `From KES ${override.amount.toLocaleString('en-US')}${override.unit ? ` ${override.unit}` : ''}`;
}

// An empty amount is allowed and means "Quote on request"
export function validateAmount(text) {
  const t = String(text ?? '').trim();
  if (t === '') return null;
  const n = Number(t);
  if (!Number.isInteger(n) || n <= 0 || n > 10000000) {
    return 'Enter a whole amount above 0, or leave it blank for "Quote on request"';
  }
  return null;
}