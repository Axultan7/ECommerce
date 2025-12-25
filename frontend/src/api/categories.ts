import client from './client'
import { Category, CategoryRequest } from '@/types/catalog'
import { Page } from '@/types/common'

export const categoriesApi = {
  getAll: async (page = 0, size = 100): Promise<Page<Category>> => {
    const response = await client.get<Page<Category>>('/api/categories', {
      params: { page, size },
    })
    return response.data
  },

  getById: async (id: string): Promise<Category> => {
    const response = await client.get<Category>(`/api/categories/${id}`)
    return response.data
  },

  create: async (data: CategoryRequest): Promise<Category> => {
    const response = await client.post<Category>('/admin/categories', data)
    return response.data
  },

  update: async (id: string, data: CategoryRequest): Promise<Category> => {
    const response = await client.put<Category>(`/admin/categories/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await client.delete(`/admin/categories/${id}`)
  },
}
