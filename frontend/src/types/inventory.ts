import { UnitType } from './catalog'

export interface InventoryLot {
  id: string
  productId: string
  productName: string
  productSku: string
  quantityAvailable: number
  expirationDate?: string
  manufacturedAt?: string
  purchasePrice?: number
  supplier?: string
  createdAt: string
  expired: boolean
  expiringSoon: boolean
}

export interface LotCreateRequest {
  productId: string
  quantity: number
  expirationDate?: string
  manufacturedAt?: string
  purchasePrice?: number
  supplier?: string
}

export interface AdjustmentRequest {
  lotId: string
  newQuantity: number
  reason?: string
}

export interface AdjustmentResponse {
  lotId: string
  previousQuantity: number
  newQuantity: number
  adjustment: number
}

export interface LotSummary {
  lotId: string
  quantity: number
  expirationDate?: string
  expired: boolean
  expiringSoon: boolean
}

export interface ProductStock {
  productId: string
  productName: string
  productSku: string
  unit: UnitType
  totalStock: number
  lots: LotSummary[]
}
