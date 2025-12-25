import { OrderStatus } from '@/types/orders'
import Badge from '@/components/ui/Badge'
import { ORDER_STATUS_LABELS } from '@/utils/constants'

interface OrderStatusBadgeProps {
  status: OrderStatus
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const variants: Record<OrderStatus, 'warning' | 'success' | 'danger'> = {
    PENDING: 'warning',
    PAID: 'success',
    CANCELLED: 'danger',
  }

  return <Badge variant={variants[status]}>{ORDER_STATUS_LABELS[status]}</Badge>
}
