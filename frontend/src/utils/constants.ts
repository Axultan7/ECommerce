import { OrderStatus } from '@/types/orders'
import { UnitType } from '@/types/catalog'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Ожидает оплаты',
  PAID: 'Оплачен',
  CANCELLED: 'Отменён',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
}

export const UNIT_OPTIONS: { value: UnitType; label: string }[] = [
  { value: 'PIECE', label: 'Штуки' },
  { value: 'KILOGRAM', label: 'Килограммы' },
  { value: 'LITER', label: 'Литры' },
  { value: 'METER', label: 'Метры' },
  { value: 'SQUARE_METER', label: 'Кв. метры' },
  { value: 'CUBIC_METER', label: 'Куб. метры' },
  { value: 'HOUR', label: 'Часы' },
]

export const PAGINATION_SIZES = [10, 20, 50, 100]
