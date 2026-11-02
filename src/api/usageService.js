import { apiClient } from './client';

/** @typedef {import('../types/apiModels').AIUsage} AIUsage */
/** @typedef {import('../types/apiModels').PaginatedResponse<AIUsage>} AIUsagePage */

export const usageService = {
  /** @returns {Promise<AIUsagePage>} */
  async getMyUsage({ limit = 20, offset = 0 } = {}) {
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const safeOffset = Math.max(Number(offset) || 0, 0);

    const result = await apiClient.get(`/api/usage/me?limit=${safeLimit}&offset=${safeOffset}`);
    const payload = result.data;
    const items = Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.usage)
        ? payload.usage
        : null;
    const total = payload?.total == null ? NaN : Number(payload.total);
    if (!items || !Number.isFinite(total)) {
      throw new Error('Backend returned an invalid usage page.');
    }
    const responseLimit = payload.limit == null || payload.limit === '' ? NaN : Number(payload.limit);
    const responseOffset = payload.offset == null || payload.offset === '' ? NaN : Number(payload.offset);

    return {
      items,
      total,
      limit: Number.isFinite(responseLimit) ? responseLimit : safeLimit,
      offset: Number.isFinite(responseOffset) ? responseOffset : safeOffset,
    };
  },
};
