import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { business } from '../config/business';
import { getRequestableServices, services } from '../config/services';
import { getServicePrices } from '../services/servicePrices';
import Services from './Services';

vi.mock('../services/servicePrices', () => ({ getServicePrices: vi.fn() }));

const renderPage = () =>
  render(
    <MemoryRouter>
      <Services />
    </MemoryRouter>
  );

const cardOf = (name) => within(screen.getByRole('heading', { name }).closest('article'));

beforeEach(() => {
  vi.resetAllMocks();
  getServicePrices.mockResolvedValue({});
});

describe('Services page', () => {
  it('shows a heading and a card for every service', async () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Our services' })).toBeInTheDocument();
    services.forEach((s) => {
      expect(screen.getByRole('heading', { name: s.name })).toBeInTheDocument();
    });
    await screen.findByText('Guide price: from KES 3,500');
  });

  it('links each requestable service to the request form', async () => {
    renderPage();
    await screen.findByText('Guide price: from KES 3,500');
    const links = screen.getAllByRole('link', { name: 'Request this service' });
    expect(links).toHaveLength(getRequestableServices().length);
    expect(links[0]).toHaveAttribute('href', '/services/request?service=airport-transfer');
  });

  it('sends self-drive hire to the cars page', async () => {
    renderPage();
    await screen.findByText('Guide price: from KES 3,500');
    expect(screen.getByRole('link', { name: 'Browse cars' })).toHaveAttribute('href', '/cars');
  });

  it('shows how to get a price by phone', async () => {
    renderPage();
    await screen.findByText('Guide price: from KES 3,500');
    expect(screen.getByRole('link', { name: business.phone })).toHaveAttribute(
      'href',
      `tel:${business.phone.replace(/\s/g, '')}`
    );
  });

  it('shows the price the admin set', async () => {
    getServicePrices.mockResolvedValue({
      'airport-transfer': { amount: 4000, unit: 'per trip' },
    });
    renderPage();
    expect(await screen.findByText('From KES 4,000 per trip')).toBeInTheDocument();
    expect(cardOf('Airport transfers').getByText('From KES 4,000 per trip')).toBeInTheDocument();
  });

  it('shows "Quote on request" when the admin left the amount blank', async () => {
    getServicePrices.mockResolvedValue({
      'airport-transfer': { amount: null, unit: 'per trip' },
    });
    renderPage();
    await waitFor(() =>
      expect(cardOf('Airport transfers').getByText('Quote on request')).toBeInTheDocument()
    );
    expect(cardOf('Airport transfers').queryByText(/Guide price/)).not.toBeInTheDocument();
  });

  it('keeps the default prices when the saved prices cannot be loaded', async () => {
    getServicePrices.mockRejectedValue(new Error('fail'));
    renderPage();
    expect(await screen.findByText('Guide price: from KES 3,500')).toBeInTheDocument();
  });
});