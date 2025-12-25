import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plus, Search, Package, AlertTriangle } from 'lucide-react'
import { productsApi } from '@/api/products'
import { inventoryApi } from '@/api/inventory'
import { formatQuantity } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { PageSpinner } from '@/components/ui/Spinner'

export default function InventoryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['admin-products', searchParams.get('search')],
    queryFn: () =>
      productsApi.getAllAdmin({
        search: searchParams.get('search') || undefined,
        size: 50,
      }),
  })

  const { data: stockData, isLoading: stockLoading } = useQuery({
    queryKey: ['product-stock', selectedProductId],
    queryFn: () => inventoryApi.getProductStock(selectedProductId!),
    enabled: !!selectedProductId,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchParams((prev) => {
      if (searchQuery) {
        prev.set('search', searchQuery)
      } else {
        prev.delete('search')
      }
      return prev
    })
  }

  if (productsLoading) {
    return <PageSpinner />
  }

  const products = productsData?.content || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Склад</h1>
        <div className="flex gap-3">
          <Link to="/admin/inventory/adjust">
            <Button variant="outline">Корректировка</Button>
          </Link>
          <Link to="/admin/inventory/lots/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Приход товара
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product list */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Товары</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Поиск..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </form>

              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {products.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => setSelectedProductId(product.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedProductId === product.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <p className="font-medium text-sm text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stock details */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Остатки
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedProductId ? (
                <div className="py-12 text-center text-gray-500">
                  Выберите товар для просмотра остатков
                </div>
              ) : stockLoading ? (
                <div className="py-12 text-center text-gray-500">Загрузка...</div>
              ) : stockData ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{stockData.productName}</p>
                      <p className="text-sm text-gray-500">SKU: {stockData.productSku}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {formatQuantity(stockData.totalStock, stockData.unit)}
                      </p>
                      <p className="text-sm text-gray-500">Общий остаток</p>
                    </div>
                  </div>

                  {stockData.lots.length === 0 ? (
                    <p className="text-center text-gray-500 py-4">Нет партий на складе</p>
                  ) : (
                    <div className="space-y-2">
                      <h3 className="font-medium text-gray-900">Партии</h3>
                      {stockData.lots.map((lot) => (
                        <div
                          key={lot.lotId}
                          className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="font-medium">
                                {formatQuantity(lot.quantity, stockData.unit)}
                              </p>
                              <p className="text-sm text-gray-500">
                                {lot.expirationDate
                                  ? `Годен до: ${lot.expirationDate}`
                                  : 'Без срока годности'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {lot.expired && (
                              <Badge variant="danger">Просрочен</Badge>
                            )}
                            {lot.expiringSoon && !lot.expired && (
                              <Badge variant="warning">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Скоро истекает
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
