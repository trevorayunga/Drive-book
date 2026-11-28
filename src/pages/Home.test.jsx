import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Home from './Home';

describe('Home page', () => {
  it('links to the cars and the services', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );
    expect(screen.getByRole('link', { name: 'Browse cars' })).toHaveAttribute('href', '/cars');
    expect(screen.getByRole('link', { name: 'Our services' })).toHaveAttribute('href', '/services');
  });
});