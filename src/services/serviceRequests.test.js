import { describe, it, expect, vi, beforeEach } from 'vitest';
import { addDoc, getDocs, updateDoc } from 'firebase/firestore';
import {
  createServiceRequest,
  getAllServiceRequests,
  setServiceRequestStatus,
} from './serviceRequests';

vi.mock('firebase/firestore', () => ({
  addDoc: vi.fn(),
  collection: vi.fn((_db, name) => `${name}-ref`),
  doc: vi.fn(() => 'request-ref'),
  getDocs: vi.fn(),
  serverTimestamp: vi.fn(() => 'now'),
  updateDoc: vi.fn(),
}));
vi.mock('../firebase', () => ({ db: {} }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('serviceRequests service', () => {
  it('creates a new request and returns its id', async () => {
    addDoc.mockResolvedValue({ id: 'r1' });
    const id = await createServiceRequest({ userId: 'u1', service: 'wedding' });
    expect(id).toBe('r1');
    expect(addDoc).toHaveBeenCalledWith('serviceRequests-ref', {
      userId: 'u1',
      service: 'wedding',
      status: 'new',
      createdAt: 'now',
    });
  });

  it('gets all requests with their ids', async () => {
    getDocs.mockResolvedValue({
      docs: [{ id: 'r1', data: () => ({ serviceName: 'Wedding cars', status: 'new' }) }],
    });
    expect(await getAllServiceRequests()).toEqual([
      { id: 'r1', serviceName: 'Wedding cars', status: 'new' },
    ]);
  });

  it('updates the status of a request', async () => {
    await setServiceRequestStatus('r1', 'contacted');
    expect(updateDoc).toHaveBeenCalledWith('request-ref', { status: 'contacted' });
  });
});