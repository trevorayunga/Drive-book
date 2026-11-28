import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getAllServiceRequests,
  setServiceRequestStatus,
} from '../../services/serviceRequests';
import ManageServiceRequests from './ManageServiceRequests';

vi.mock('../../services/serviceRequests', () => ({
  getAllServiceRequests: vi.fn(),
  setServiceRequestStatus: vi.fn(),
}));

const requests = [
  { id: 'r1', serviceName: 'Wedding cars', userName: 'Amina', date: '2026-12-05', time: '09:00', pickup: 'Karen, Nairobi', destination: 'Kiambu Road', passengers: 4, phone: '+254712345678', message: 'White ribbons please', status: 'new' },
  { id: 'r2', serviceName: 'Airport transfers', userName: 'Joseph', date: '2026-12-01', time: '', pickup: 'Westlands', destination: '', passengers: 1, phone: '+254722000111', message: '', status: 'confirmed' },
  { id: 'r3', serviceName: 'Chauffeur-driven hire', userName: 'Mary', date: '2026-12-10', pickup: 'Kilimani', passengers: 2, phone: '+254733000222', status: 'new' },
];

const renderPage = () =>
  render(
    <MemoryRouter>
      <ManageServiceRequests />
    </MemoryRouter>
  );

beforeEach(() => {
  vi.resetAllMocks();
  getAllServiceRequests.mockResolvedValue(requests);
});

describe('ManageServiceRequests', () => {
  it('lists requests with the latest date first', async () => {
    renderPage();
    expect(screen.getByText('Loading requests...')).toBeInTheDocument();
    const items = await screen.findAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('Mary');
    expect(items[1]).toHaveTextContent('Amina');
    expect(items[2]).toHaveTextContent('Joseph');
  });

  it('shows the details of a request', async () => {
    renderPage();
    expect(await screen.findByText('Amina · 2026-12-05 at 09:00')).toBeInTheDocument();
    expect(screen.getByText('Karen, Nairobi to Kiambu Road · 4 passengers')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '+254712345678' })).toHaveAttribute(
      'href',
      'tel:+254712345678'
    );
    expect(screen.getByText('Message: White ribbons please')).toBeInTheDocument();
  });

  it('leaves out the time, destination and message when they are empty', async () => {
    renderPage();
    expect(await screen.findByText('Joseph · 2026-12-01')).toBeInTheDocument();
    expect(screen.getByText('Westlands · 1 passenger')).toBeInTheDocument();
    expect(screen.getAllByText(/^Message:/)).toHaveLength(1);
  });

  it('counts the new requests', async () => {
    renderPage();
    expect(await screen.findByText('2 new requests')).toBeInTheDocument();
  });

  it('uses the singular for one new request', async () => {
    getAllServiceRequests.mockResolvedValue([requests[0]]);
    renderPage();
    expect(await screen.findByText('1 new request')).toBeInTheDocument();
  });

  it('changes the status of a request', async () => {
    setServiceRequestStatus.mockResolvedValue();
    renderPage();
    const select = await screen.findByLabelText('Status for Amina, Wedding cars');
    await userEvent.selectOptions(select, 'contacted');
    expect(setServiceRequestStatus).toHaveBeenCalledWith('r1', 'contacted');
    expect(await screen.findByText('1 new request')).toBeInTheDocument();
    expect(screen.getByLabelText('Status for Amina, Wedding cars')).toHaveValue('contacted');
  });

  it('shows an error when a status change fails', async () => {
    setServiceRequestStatus.mockRejectedValue(new Error('fail'));
    renderPage();
    const select = await screen.findByLabelText('Status for Amina, Wedding cars');
    await userEvent.selectOptions(select, 'contacted');
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not update the request/i);
  });

  it('filters by status', async () => {
    renderPage();
    await screen.findAllByRole('listitem');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'confirmed');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent('Joseph');
  });

  it('shows an empty message when there are no requests', async () => {
    getAllServiceRequests.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText('No requests found.')).toBeInTheDocument();
  });

  it('shows an error when the requests cannot be loaded', async () => {
    getAllServiceRequests.mockRejectedValue(new Error('fail'));
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load service requests/i);
  });
});