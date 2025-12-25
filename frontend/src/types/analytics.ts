import { UnitType } from './catalog'

export interface TodayStats {
  date: string
  paidOrdersCount: number
  soldUnits: number
  revenue: number
}

export interface ReorderItem {
  productId: string
  sku: string
  name: string
  currentStock: number
  reorderPoint: number
  missingAmount: number
  unit: UnitType
}

export interface ReorderListResponse {
  items: ReorderItem[]
}

export interface TopProduct {
  rank: number
  productId: string
  sku: string
  name: string
  soldQuantity: number
  revenue: number
  unit: UnitType
}

export interface TopProductsResponse {
  period: {
    from: string
    to: string
  }
  products: TopProduct[]
}
