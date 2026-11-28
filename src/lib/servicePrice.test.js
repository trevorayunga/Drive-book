import { describe, it, expect } from 'vitest';
import { PRICE_UNITS, formatServicePrice, validateAmount } from './servicePrice';

describe('formatServicePrice', () => {
  it('uses the default text when the admin has not set a price', () => {
    expect(formatServicePrice(undefined, 'Guide price: from KES 3,500')).toBe(
      'Guide price: from KES 3,500'
    );
  });

  it('shows the amount and unit the admin saved', () => {
    expect(formatServicePrice({ amount: 3500, unit: 'per trip' }, 'x')).toBe(
      'From KES 3,500 per trip'
    );
  });

  it('shows "Quote on request" when the amount is blank', () => {
    expect(formatServicePrice({ amount: null, unit: 'per trip' }, 'x')).toBe('Quote on request');
  });

  it('leaves out the unit when there is none', () => {
    expect(formatServicePrice({ amount: 8000, unit: '' }, 'x')).toBe('From KES 8,000');
  });
});

describe('validateAmount', () => {
  it('accepts a blank amount and whole amounts', () => {
    expect(validateAmount('')).toBeNull();
    expect(validateAmount()).toBeNull();
    expect(validateAmount('3500')).toBeNull();
    expect(validateAmount(' 4000 ')).toBeNull();
  });

  it('rejects zero, negatives, decimals, text and huge numbers', () => {
    ['0', '-5', '2.5', 'abc', '10000001'].forEach((value) => {
      expect(validateAmount(value)).toMatch(/whole amount/i);
    });
  });
});

describe('PRICE_UNITS', () => {
  it('lists the units admins can choose', () => {
    expect(PRICE_UNITS).toEqual(['per trip', 'per day', 'per hour', 'per event']);
  });
});