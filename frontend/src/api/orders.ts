import client from './client'
import { Order, OrderSummary, OrderCreateRequest, OrderFilters } from '@/types/orders'
import { Page } from '@/types/common'

export const ordersApi = {
  // Customer endpoints
  create: async (data: OrderCreateRequest): Promise<Order> => {
    const response = await client.post<Order>('/orders', data)
    return response.data
  },

  getMyOrders: async (page = 0, size = 10): Promise<Page<OrderSummary>> => {
    const response = await client.get<Page<OrderSummary>>('/orders', {
      params: { page, size, sort: 'createdAt,desc' },
    })
    return response.data
  },

  getById: async (id: string): Promise<Order> => {
    const response = await client.get<Order>(`/orders/${id}`)
    return response.data
  },

  pay: async (id: string): Promise<Order> => {
    const response = await client.post<Order>(`/orders/${id}/pay`)
    return response.data
  },

  cancel: async (id: string): Promise<Order> => {
    const response = await client.post<Order>(`/orders/${id}/cancel`)
    return response.data
  },

  // Admin endpoints
  getAllAdmin: async (filters: OrderFilters = {}): Promise<Page<OrderSummary>> => {
    const response = await client.get<Page<OrderSummary>>('/admin/orders', {
      params: {
        status: filters.status,
        page: filters.page ?? 0,
        size: filters.size ?? 20,
        sort: filters.sort ?? 'createdAt,desc',
      },
    })
    return response.data
  },

  getByIdAdmin: async (id: string): Promise<Order> => {
    const response = await client.get<Order>(`/admin/orders/${id}`)
    return response.data
  },
}
