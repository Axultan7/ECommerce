import client from './client'
import {
  InventoryLot,
  LotCreateRequest,
  AdjustmentRequest,
  AdjustmentResponse,
  ProductStock,
} from '@/types/inventory'

export const inventoryApi = {
  createLot: async (data: LotCreateRequest): Promise<InventoryLot> => {
    const response = await client.post<InventoryLot>('/admin/inventory/lots', data)
    return response.data
  },

  getLotById: async (id: string): Promise<InventoryLot> => {
    const response = await client.get<InventoryLot>(`/admin/inventory/lots/${id}`)
    return response.data
  },

  adjustStock: async (data: AdjustmentRequest): Promise<AdjustmentResponse> => {
    const response = await client.post<AdjustmentResponse>('/admin/inventory/adjust', data)
    return response.data
  },

  getProductStock: async (productId: string): Promise<ProductStock> => {
    const response = await client.get<ProductStock>(`/admin/inventory/products/${productId}/stock`)
    return response.data
  },
}
