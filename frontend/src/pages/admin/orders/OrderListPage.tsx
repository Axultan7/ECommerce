import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Eye } from 'lucide-react'
import { ordersApi } from '@/api/orders'
import { OrderStatus } from '@/types/orders'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import OrderStatusBadge from '@/components/shared/OrderStatusBadge'
import { Table, TableHeader, TableBody, TableRow, TableCell } from '@/components/ui/Table'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'

export default function OrderListPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = parseInt(searchParams.get('page') || '0')
  const status = searchParams.get('status') as OrderStatus | null

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, status],
    queryFn: () =>
      ordersApi.getAllAdmin({
        page,
        status: status || undefined,
      }),
  })

  if (isLoading) {
    return <PageSpinner />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Заказы</h1>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <select
          value={status || ''}
          onChange={(e) => {
            setSearchParams((prev) => {
              if (e.target.value) {
                prev.set('status', e.target.value)
              } else {
                prev.delete('status')
              }
              prev.delete('page')
              return prev
            })
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Все статусы</option>
          <option value="PENDING">Ожидает оплаты</option>
          <option value="PAID">Оплачен</option>
          <option value="CANCELLED">Отменён</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell header>Номер</TableCell>
              <TableCell header>Клиент</TableCell>
              <TableCell header>Статус</TableCell>
              <TableCell header>Сумма</TableCell>
              <TableCell header>Дата</TableCell>
              <TableCell header>Действия</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.content.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">#{order.id.slice(0, 8)}</TableCell>
                <TableCell>{order.itemsCount} товаров</TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(order.totalAmount)}
                </TableCell>
                <TableCell className="text-gray-500">
                  {formatDateTime(order.createdAt)}
                </TableCell>
                <TableCell>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="p-1 text-gray-600 hover:text-primary-600"
                    title="Просмотреть"
                  >
                    <Eye className="w-5 h-5" />
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {data && data.totalPages > 1 && (
          <div className="p-4 border-t border-gray-200">
            <Pagination
              currentPage={page}
              totalPages={data.totalPages}
              onPageChange={(p) =>
                setSearchParams((prev) => {
                  prev.set('page', p.toString())
                  return prev
                })
              }
            />
          </div>
        )}
      </div>
    </div>
  )
}
