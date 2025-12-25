import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Package } from 'lucide-react'
import { ordersApi } from '@/api/orders'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import OrderStatusBadge from '@/components/shared/OrderStatusBadge'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import { useState } from 'react'

export default function OrdersPage() {
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['orders', page],
    queryFn: () => ordersApi.getMyOrders(page),
  })

  if (isLoading) {
    return <PageSpinner />
  }

  const orders = data?.content || []

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Мои заказы</h1>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-medium text-gray-900 mb-2">Заказов пока нет</h2>
          <p className="text-gray-500 mb-6">Оформите первый заказ в нашем каталоге</p>
          <Link
            to="/catalog"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="block bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-gray-900">
                      Заказ #{order.id.slice(0, 8)}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <span className="font-bold text-gray-900">
                    {formatCurrency(order.totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{order.itemsCount} товаров</span>
                  <span>{formatDateTime(order.createdAt)}</span>
                </div>
              </Link>
            ))}
          </div>

          {data && data.totalPages > 1 && (
            <div className="mt-6">
              <Pagination
                currentPage={page}
                totalPages={data.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
