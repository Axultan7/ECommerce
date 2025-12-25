import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { ordersApi } from '@/api/orders'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import OrderStatusBadge from '@/components/shared/OrderStatusBadge'
import Button from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { PageSpinner } from '@/components/ui/Spinner'
import toast from 'react-hot-toast'

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.getById(id!),
    enabled: !!id,
  })

  const cancelMutation = useMutation({
    mutationFn: ordersApi.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Заказ отменён')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка отмены заказа')
    },
  })

  const payMutation = useMutation({
    mutationFn: ordersApi.pay,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Заказ оплачен')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка оплаты')
    },
  })

  if (isLoading) {
    return <PageSpinner />
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Заказ не найден</h1>
        <Link to="/orders" className="text-primary-600 hover:text-primary-700">
          Вернуться к заказам
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link
        to="/orders"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Назад к заказам
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Заказ #{order.id.slice(0, 8)}
          </h1>
          <p className="text-gray-500">{formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Товары</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{item.productName}</p>
                      <p className="text-sm text-gray-500">
                        SKU: {item.productSku} • {item.quantity}{' '}
                        × {formatCurrency(item.unitPrice)}
                      </p>
                    </div>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order summary */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Итого</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Товары</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Доставка</span>
                  <span className="text-green-600">Бесплатно</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-lg">
                  <span>Итого</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>

              {order.status === 'PENDING' && (
                <div className="space-y-2">
                  <Button
                    className="w-full"
                    onClick={() => payMutation.mutate(order.id)}
                    isLoading={payMutation.isPending}
                  >
                    Оплатить
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => cancelMutation.mutate(order.id)}
                    isLoading={cancelMutation.isPending}
                  >
                    Отменить заказ
                  </Button>
                </div>
              )}

              {order.paidAt && (
                <p className="text-sm text-gray-500 text-center">
                  Оплачен: {formatDateTime(order.paidAt)}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
