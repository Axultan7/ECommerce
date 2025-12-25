import client from './client'
import { Product, ProductRequest, ProductFilters } from '@/types/catalog'
import { Page } from '@/types/common'

export const productsApi = {
  getAll: async (filters: ProductFilters = {}): Promise<Page<Product>> => {
    const response = await client.get<Page<Product>>('/api/products', {
      params: {
        categoryId: filters.categoryId,
        isActive: filters.isActive ?? true,
        search: filters.search,
        page: filters.page ?? 0,
        size: filters.size ?? 20,
        sort: filters.sort ?? 'name,asc',
      },
    })
    return response.data
  },

  getById: async (id: string): Promise<Product> => {
    const response = await client.get<Product>(`/api/products/${id}`)
    return response.data
  },

  getBySku: async (sku: string): Promise<Product> => {
    const response = await client.get<Product>(`/api/products/sku/${sku}`)
    return response.data
  },

  // Admin endpoints
  getAllAdmin: async (filters: ProductFilters = {}): Promise<Page<Product>> => {
    const response = await client.get<Page<Product>>('/admin/products', {
      params: {
        categoryId: filters.categoryId,
        isActive: filters.isActive,
        search: filters.search,
        page: filters.page ?? 0,
        size: filters.size ?? 20,
        sort: filters.sort ?? 'createdAt,desc',
      },
    })
    return response.data
  },

  create: async (data: ProductRequest): Promise<Product> => {
    const response = await client.post<Product>('/admin/products', data)
    return response.data
  },

  update: async (id: string, data: ProductRequest): Promise<Product> => {
    const response = await client.put<Product>(`/admin/products/${id}`, data)
    return response.data
  },

  activate: async (id: string): Promise<void> => {
    await client.put(`/admin/products/${id}/activate`)
  },

  deactivate: async (id: string): Promise<void> => {
    await client.put(`/admin/products/${id}/deactivate`)
  },
}
