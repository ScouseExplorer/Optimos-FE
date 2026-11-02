import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Onboarding from './onboarding';

test('shows setup guidance without presenting hardcoded completion progress', () => {
  render(
    <MemoryRouter>
      <Onboarding />
    </MemoryRouter>
  );

  expect(screen.getByText('Suggested setup')).toBeInTheDocument();
  expect(screen.queryByText(/steps completed/i)).not.toBeInTheDocument();
});
