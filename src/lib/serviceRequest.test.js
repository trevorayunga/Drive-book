import { describe, it, expect } from 'vitest';
import { STATUSES, validateServiceRequest } from './serviceRequest';

const today = '2026-11-24';
const valid = {
  service: 'wedding',
  date: '2026-12-05',
  pickup: 'Karen, Nairobi',
  passengers: '4',
  phone: '0712 345 678',
  message: '',
};

describe('validateServiceRequest', () => {
  it('accepts a valid request', () => {
    expect(validateServiceRequest(valid, today)).toBeNull();
  });

  it('uses the current date by default', () => {
    expect(validateServiceRequest({ ...valid, date: '2000-01-01' })).toMatch(/past/i);
  });

  it('requires a service, a date and a pickup', () => {
    expect(validateServiceRequest({ ...valid, service: '' }, today)).toMatch(/service/i);
    expect(validateServiceRequest({ ...valid, date: '' }, today)).toMatch(/date/i);
    expect(validateServiceRequest({ ...valid, pickup: '  ' }, today)).toMatch(/pickup/i);
  });

  it('rejects a date in the past', () => {
    expect(validateServiceRequest({ ...valid, date: '2026-11-01' }, today)).toMatch(/past/i);
  });

  it('checks the number of passengers', () => {
    expect(validateServiceRequest({ ...valid, passengers: '0' }, today)).toMatch(/passengers/i);
    expect(validateServiceRequest({ ...valid, passengers: '51' }, today)).toMatch(/passengers/i);
    expect(validateServiceRequest({ ...valid, passengers: '2.5' }, today)).toMatch(/passengers/i);
    expect(validateServiceRequest({ ...valid, passengers: '' }, today)).toMatch(/passengers/i);
  });

  it('checks the phone number', () => {
    expect(validateServiceRequest({ ...valid, phone: '123' }, today)).toMatch(/phone number/i);
  });

  it('limits the message length', () => {
    expect(
      validateServiceRequest({ ...valid, message: 'a'.repeat(501) }, today)
    ).toMatch(/message/i);
    expect(validateServiceRequest({ ...valid, message: 'a'.repeat(500) }, today)).toBeNull();
  });
});

describe('STATUSES', () => {
  it('lists the request statuses in order', () => {
    expect(STATUSES).toEqual(['new', 'contacted', 'confirmed', 'completed', 'cancelled']);
  });
});