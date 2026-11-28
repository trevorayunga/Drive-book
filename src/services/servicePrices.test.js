import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getDocs, setDoc } from 'firebase/firestore';
import { getServicePrices, setServicePrice } from './servicePrices';

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => 'services-ref'),
  doc: vi.fn(() => 'service-ref'),
  getDocs: vi.fn(),
  setDoc: vi.fn(),
}));
vi.mock('../firebase', () => ({ db: {} }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('servicePrices service', () => {
  it('returns the saved prices keyed by service id', async () => {
    getDocs.mockResolvedValue({
      docs: [
        { id: 'airport-transfer', data: () => ({ amount: 3500, unit: 'per trip' }) },
        { id: 'wedding', data: () => ({ amount: null, unit: 'per event' }) },
      ],
    });
    expect(await getServicePrices()).toEqual({
      'airport-transfer': { amount: 3500, unit: 'per trip' },
      wedding: { amount: null, unit: 'per event' },
    });
  });

  it('saves a price', async () => {
    await setServicePrice('chauffeur', { amount: 9000, unit: 'per day' });
    expect(setDoc).toHaveBeenCalledWith('service-ref', { amount: 9000, unit: 'per day' });
  });

  it('saves "Quote on request" as a null amount', async () => {
    await setServicePrice('wedding', { amount: null, unit: 'per event' });
    expect(setDoc).toHaveBeenCalledWith('service-ref', { amount: null, unit: 'per event' });
  });
});