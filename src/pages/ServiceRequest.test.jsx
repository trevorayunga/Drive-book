import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createServiceRequest } from '../services/serviceRequests';
import ServiceRequest from './ServiceRequest';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { uid: 'u1', displayName: 'Trevor' } }),
}));
vi.mock('../services/serviceRequests', () => ({ createServiceRequest: vi.fn() }));

const renderAt = (path = '/services/request') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ServiceRequest />
    </MemoryRouter>
  );

const fill = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const fillValidForm = () => {
  fill('Service', 'airport-transfer');
  fill('Date needed', '2099-03-10');
  fill('Time (optional)', '14:30');
  fill('Pickup location', 'JKIA');
  fill('Destination (optional)', 'Westlands');
  fill('Number of passengers', '3');
  fill('Phone number', '0712 345 678');
  fill('Message (optional)', 'Flight KQ100');
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe('ServiceRequest page', () => {
  it('preselects the service from the link', () => {
    renderAt('/services/request?service=wedding');
    expect(screen.getByLabelText('Service')).toHaveValue('wedding');
  });

  it('ignores an unknown service in the link', () => {
    renderAt('/services/request?service=nope');
    expect(screen.getByLabelText('Service')).toHaveValue('');
  });

  it('offers the requestable services only', () => {
    renderAt();
    expect(screen.getByRole('option', { name: 'Airport transfers' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Self-drive car hire' })).not.toBeInTheDocument();
  });

  it('shows a validation error and does not send', async () => {
    renderAt();
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a service');
    expect(createServiceRequest).not.toHaveBeenCalled();
  });

  it('sends the request and shows a confirmation', async () => {
    createServiceRequest.mockResolvedValue('r1');
    renderAt();
    fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));

    expect(createServiceRequest).toHaveBeenCalledWith({
      userId: 'u1',
      userName: 'Trevor',
      service: 'airport-transfer',
      serviceName: 'Airport transfers',
      date: '2099-03-10',
      time: '14:30',
      pickup: 'JKIA',
      destination: 'Westlands',
      passengers: 3,
      phone: '+254712345678',
      message: 'Flight KQ100',
    });
    expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('+254712345678');
    expect(screen.getByRole('link', { name: 'Back to services' })).toHaveAttribute('href', '/services');
  });

  it('shows the error code when sending fails', async () => {
    createServiceRequest.mockRejectedValue(
      Object.assign(new Error('denied'), { code: 'permission-denied' })
    );
    renderAt();
    fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/permission-denied/);
  });

  it('shows a generic message when the error has no code', async () => {
    createServiceRequest.mockRejectedValue(new Error('boom'));
    renderAt();
    fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/unknown error/);
  });

  it('disables the button while sending', async () => {
    createServiceRequest.mockReturnValue(new Promise(() => {}));
    renderAt();
    fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  });
});