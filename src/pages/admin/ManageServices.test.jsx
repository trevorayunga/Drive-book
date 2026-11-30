import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getRequestableServices } from '../../config/services';
import { getServicePrices, setServicePrice } from '../../services/servicePrices';
import ManageServices from './ManageServices';

vi.mock('../../services/servicePrices', () => ({
  getServicePrices: vi.fn(),
  setServicePrice: vi.fn(),
}));

const renderPage = () =>
  render(
    <MemoryRouter>
      <ManageServices />
    </MemoryRouter>
  );

const save = (name) => userEvent.click(screen.getByRole('button', { name: `Save price for ${name}` }));

beforeEach(() => {
  vi.resetAllMocks();
  getServicePrices.mockResolvedValue({
    'airport-transfer': { amount: 3500, unit: 'per trip' },
    wedding: { amount: null, unit: 'per event' },
  });
});

describe('ManageServices', () => {
  it('shows a price row for every requestable service', async () => {
    renderPage();
    expect(screen.getByText('Loading prices...')).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Service prices' });
    getRequestableServices().forEach((s) => {
      expect(screen.getByLabelText(`Price for ${s.name}`)).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/staff-ymca');
  });

  it('shows the prices that are already saved', async () => {
    renderPage();
    expect(await screen.findByLabelText('Price for Airport transfers')).toHaveValue(3500);
    expect(screen.getByLabelText('Unit for Airport transfers')).toHaveValue('per trip');
    expect(screen.getByLabelText('Price for Wedding cars')).toHaveValue(null);
    expect(screen.getByLabelText('Unit for Wedding cars')).toHaveValue('per event');
    expect(screen.getByLabelText('Unit for Chauffeur-driven hire')).toHaveValue('per trip');
  });

  it('saves a new price and unit', async () => {
    setServicePrice.mockResolvedValue();
    renderPage();
    const input = await screen.findByLabelText('Price for Chauffeur-driven hire');
    fireEvent.change(input, { target: { value: '9000' } });
    await userEvent.selectOptions(screen.getByLabelText('Unit for Chauffeur-driven hire'), 'per day');
    await save('Chauffeur-driven hire');
    expect(setServicePrice).toHaveBeenCalledWith('chauffeur', { amount: 9000, unit: 'per day' });
    expect(await screen.findByRole('status')).toHaveTextContent('Saved');
  });

  it('saves a blank amount as "Quote on request"', async () => {
    setServicePrice.mockResolvedValue();
    renderPage();
    const input = await screen.findByLabelText('Price for Airport transfers');
    fireEvent.change(input, { target: { value: '' } });
    await save('Airport transfers');
    expect(setServicePrice).toHaveBeenCalledWith('airport-transfer', {
      amount: null,
      unit: 'per trip',
    });
  });

  it('shows an error for an invalid amount and does not save', async () => {
    renderPage();
    const input = await screen.findByLabelText('Price for Airport transfers');
    fireEvent.change(input, { target: { value: '-5' } });
    await save('Airport transfers');
    expect(await screen.findByRole('alert')).toHaveTextContent(/whole amount/i);
    expect(setServicePrice).not.toHaveBeenCalled();
  });

  it('shows an error when saving fails', async () => {
    setServicePrice.mockRejectedValue(new Error('fail'));
    renderPage();
    await screen.findByLabelText('Price for Airport transfers');
    await save('Airport transfers');
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not save/i);
  });

  it('still shows the rows when the saved prices cannot be loaded', async () => {
    getServicePrices.mockRejectedValue(new Error('fail'));
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load saved prices/i);
    expect(screen.getByLabelText('Price for Airport transfers')).toBeInTheDocument();
  });
});