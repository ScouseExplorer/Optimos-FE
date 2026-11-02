import { apiClient } from './client';

/** @typedef {import('../types/apiModels').CreditWallet} CreditWallet */
/** @typedef {import('../types/apiModels').CreditTransaction} CreditTransaction */
/** @typedef {import('../types/apiModels').FeatureCost} FeatureCost */
/** @typedef {import('../types/apiModels').PaginatedResponse<CreditTransaction>} CreditTransactionPage */

const normalizePagination = ({ payload, fallbackLimit, fallbackOffset }) => {
  const parsedLimit = payload?.limit == null || payload.limit === '' ? NaN : Number(payload.limit);
  const parsedOffset = payload?.offset == null || payload.offset === '' ? NaN : Number(payload.offset);

  return {
    limit: Number.isFinite(parsedLimit) ? parsedLimit : fallbackLimit,
    offset: Number.isFinite(parsedOffset) ? parsedOffset : fallbackOffset,
  };
};

export const creditsService = {
  /** @returns {Promise<CreditWallet|null>} */
  async getWallet() {
    const result = await apiClient.get('/api/credits/wallet');
    if (!result.data || typeof result.data !== 'object' || Array.isArray(result.data)) {
      throw new Error('Backend returned an invalid credits wallet.');
    }
    return result.data;
  },

  /** @returns {Promise<CreditTransactionPage>} */
  async getTransactions({ limit = 20, offset = 0 } = {}) {
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const safeOffset = Math.max(Number(offset) || 0, 0);

    const result = await apiClient.get(`/api/credits/transactions?limit=${safeLimit}&offset=${safeOffset}`);
    const payload = result.data;
    const items = Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.transactions)
        ? payload.transactions
        : null;
    const total = payload?.total == null ? NaN : Number(payload.total);
    if (!items || !Number.isFinite(total)) {
      throw new Error('Backend returned an invalid transaction page.');
    }
    const pagination = normalizePagination({
      payload,
      fallbackLimit: safeLimit,
      fallbackOffset: safeOffset,
    });

    return {
      items,
      total,
      limit: pagination.limit,
      offset: pagination.offset,
    };
  },

  /** @returns {Promise<FeatureCost[]>} */
  async getFeatureCosts() {
    const result = await apiClient.get('/api/credits/feature-costs');
    const payload = result.data;

    if (Array.isArray(payload)) {
      return payload;
    }

    if (Array.isArray(payload?.items)) {
      return payload.items;
    }

    if (Array.isArray(payload?.costs)) {
      return payload.costs;
    }

    throw new Error('Backend returned an invalid feature-cost response.');
  },
};
