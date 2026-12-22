import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import Pricing from './pricing';

jest.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => require('react').createElement('a', { ...props, href: to }, children),
}), { virtual: true });
jest.mock('../auth/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: false }) }));

test('shows the four plans and switches paid plans to annual prices', () => {
  render(<Pricing />);

  const plans = within(screen.getByRole('region', { name: 'Available plans' }));
  ['Free', 'Pro', 'Growth', 'Agency'].forEach(name => {
    expect(plans.getByText(name)).toBeInTheDocument();
  });
  expect(plans.queryByText('Basic')).not.toBeInTheDocument();
  expect(plans.getByText('9.99')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Annual' }));
  expect(plans.getByText('7.99')).toBeInTheDocument();
  expect(plans.getByText('0')).toBeInTheDocument();
  expect(plans.getByText('£95.88/year, billed annually upfront')).toBeInTheDocument();
});