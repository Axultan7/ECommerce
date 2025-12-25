import { useQuery } from '@tanstack/react-query'
import { Package, ShoppingBag, DollarSign, AlertTriangle } from 'lucide-react'
import { analyticsApi } from '@/api/analytics'
import { formatCurrency, formatQuantity } from '@/utils/formatters'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Table, TableHeader, TableBody, TableRow, TableCell } from '@/components/ui/Table'
import { PageSpinner } from '@/components/ui/Spinner'

export default function DashboardPage() {
  const { data: todayStats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard', 'today'],
    queryFn: analyticsApi.getTodayStats,
  })

  const { data: reorderList, isLoading: reorderLoading } = useQuery({
    queryKey: ['dashboard', 'reorder'],
    queryFn: analyticsApi.getReorderList,
  })

  const { data: topProducts, isLoading: topLoading } = useQuery({
    queryKey: ['dashboard', 'top-products'],
    queryFn: () => analyticsApi.getTopProducts('30d'),
  })

  if (statsLoading) {
    return <PageSpinner />
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Дашборд</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <ShoppingBag className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Заказов сегодня</p>
                <p className="text-2xl font-bold text-gray-900">
                  {todayStats?.paidOrdersCount || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Выручка сегодня</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(todayStats?.revenue || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Package className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Продано единиц</p>
                <p className="text-2xl font-bold text-gray-900">
                  {todayStats?.soldUnits?.toFixed(2) || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reorder list */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="w-5 h-5 text-yellow-500 mr-2" />
              Товары к заказу
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reorderLoading ? (
              <div className="py-8 text-center text-gray-500">Загрузка...</div>
            ) : reorderList?.items.length === 0 ? (
              <div className="py-8 text-center text-gray-500">
                Все товары в достаточном количестве
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableCell header>Товар</TableCell>
                    <TableCell header>Остаток</TableCell>
                    <TableCell header>Нужно</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reorderList?.items.slice(0, 5).map((item) => (
                    <TableRow key={item.productId}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.sku}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatQuantity(item.currentStock, item.unit)}
                      </TableCell>
                      <TableCell className="text-red-600 font-medium">
                        +{formatQuantity(item.missingAmount, item.unit)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Top products */}
        <Card>
          <CardHeader>
            <CardTitle>Топ-5 товаров за 30 дней</CardTitle>
          </CardHeader>
          <CardContent>
            {topLoading ? (
              <div className="py-8 text-center text-gray-500">Загрузка...</div>
            ) : topProducts?.products.length === 0 ? (
              <div className="py-8 text-center text-gray-500">Нет данных</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableCell header>#</TableCell>
                    <TableCell header>Товар</TableCell>
                    <TableCell header>Продано</TableCell>
                    <TableCell header>Выручка</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts?.products.map((product) => (
                    <TableRow key={product.productId}>
                      <TableCell>{product.rank}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.sku}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatQuantity(product.soldQuantity, product.unit)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(product.revenue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
