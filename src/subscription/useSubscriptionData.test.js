import { renderHook, waitFor } from '@testing-library/react';
import { subscriptionService } from '../api/subscriptionService';
import { useSubscriptionData } from './useSubscriptionData';

jest.mock('../api/subscriptionService', () => ({
  subscriptionService: {
    getMySubscription: jest.fn(),
    getUsageSummary: jest.fn(),
    getEntitlements: jest.fn(),
  },
}));

test('uses the subscription message limit for usage remaining', async () => {
  subscriptionService.getMySubscription.mockResolvedValue({ tier: 'free', messages_limit: 100 });
  subscriptionService.getUsageSummary.mockResolvedValue({ messages_remaining: 100 });
  subscriptionService.getEntitlements.mockResolvedValue({});

  const { result } = renderHook(() => useSubscriptionData());

  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(result.current.usageSummary).toEqual({ remaining: 100, limit: 100 });
});