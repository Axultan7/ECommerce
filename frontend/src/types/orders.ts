export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED'

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productSku: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  status: OrderStatus
  items: OrderItem[]
  totalAmount: number
  createdAt: string
  paidAt?: string
}

export interface OrderSummary {
  id: string
  status: OrderStatus
  totalAmount: number
  itemsCount: number
  createdAt: string
  paidAt?: string
}

export interface OrderItemRequest {
  productId: string
  quantity: number
}

export interface OrderCreateRequest {
  items: OrderItemRequest[]
}

export interface OrderFilters {
  status?: OrderStatus
  page?: number
  size?: number
  sort?: string
}
