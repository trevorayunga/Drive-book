import { describe, it, expect } from 'vitest';
import { getRequestableServices, services } from './services';

describe('services config', () => {
  it('gives every service a unique id', () => {
    const ids = services.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('returns only the services customers can request', () => {
    const requestable = getRequestableServices();
    expect(requestable.length).toBe(services.length - 1);
    expect(requestable.some((s) => s.id === 'self-drive')).toBe(false);
    expect(requestable.some((s) => s.id === 'wedding')).toBe(true);
  });
});