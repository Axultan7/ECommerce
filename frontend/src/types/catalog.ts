export type UnitType = 'PIECE' | 'KILOGRAM' | 'LITER' | 'METER' | 'SQUARE_METER' | 'CUBIC_METER' | 'HOUR'

export interface Category {
  id: string
  name: string
  defaultUnit: UnitType
  description?: string
  createdAt: string
}

export interface CategoryRequest {
  name: string
  defaultUnit: UnitType
  description?: string
}

export interface Product {
  id: string
  sku: string
  name: string
  categoryId: string
  categoryName: string
  unit: UnitType
  price: number
  costPrice?: number
  description?: string
  images: string[]
  isActive: boolean
  reorderPoint: number
  createdAt: string
}

export interface ProductRequest {
  sku: string
  name: string
  categoryId: string
  unit?: UnitType
  price: number
  costPrice?: number
  description?: string
  images?: string[]
  isActive?: boolean
  reorderPoint: number
}

export interface ProductFilters {
  categoryId?: string
  isActive?: boolean
  search?: string
  page?: number
  size?: number
  sort?: string
}
