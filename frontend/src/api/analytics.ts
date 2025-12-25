import client from './client'
import { TodayStats, ReorderListResponse, TopProductsResponse } from '@/types/analytics'

export const analyticsApi = {
  getTodayStats: async (): Promise<TodayStats> => {
    const response = await client.get<TodayStats>('/admin/dashboard/today')
    return response.data
  },

  getReorderList: async (): Promise<ReorderListResponse> => {
    const response = await client.get<ReorderListResponse>('/admin/dashboard/reorder')
    return response.data
  },

  getTopProducts: async (
    period?: string,
    from?: string,
    to?: string,
    limit = 5
  ): Promise<TopProductsResponse> => {
    const response = await client.get<TopProductsResponse>('/admin/dashboard/top-products', {
      params: { period, from, to, limit },
    })
    return response.data
  },
}
