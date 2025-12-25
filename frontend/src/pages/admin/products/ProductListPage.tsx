import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit, ToggleLeft, ToggleRight } from 'lucide-react'
import { productsApi } from '@/api/products'
import { formatCurrency } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableCell } from '@/components/ui/Table'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import toast from 'react-hot-toast'

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const queryClient = useQueryClient()

  const page = parseInt(searchParams.get('page') || '0')
  const isActive = searchParams.get('isActive')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page, searchParams.get('search'), isActive],
    queryFn: () =>
      productsApi.getAllAdmin({
        page,
        search: searchParams.get('search') || undefined,
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      }),
  })

  const activateMutation = useMutation({
    mutationFn: productsApi.activate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      toast.success('Товар активирован')
    },
  })

  const deactivateMutation = useMutation({
    mutationFn: productsApi.deactivate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      toast.success('Товар деактивирован')
    },
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchParams((prev) => {
      if (searchQuery) {
        prev.set('search', searchQuery)
      } else {
        prev.delete('search')
      }
      prev.delete('page')
      return prev
    })
  }

  const handleToggleActive = (id: string, currentlyActive: boolean) => {
    if (currentlyActive) {
      deactivateMutation.mutate(id)
    } else {
      activateMutation.mutate(id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Товары</h1>
        <Link to="/admin/products/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Добавить товар
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по названию или SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </form>
        <select
          value={isActive || ''}
          onChange={(e) => {
            setSearchParams((prev) => {
              if (e.target.value) {
                prev.set('isActive', e.target.value)
              } else {
                prev.delete('isActive')
              }
              prev.delete('page')
              return prev
            })
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Все статусы</option>
          <option value="true">Активные</option>
          <option value="false">Неактивные</option>
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <PageSpinner />
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableCell header>Товар</TableCell>
                <TableCell header>Категория</TableCell>
                <TableCell header>Цена</TableCell>
                <TableCell header>Статус</TableCell>
                <TableCell header>Действия</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.content.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                    </div>
                  </TableCell>
                  <TableCell>{product.categoryName}</TableCell>
                  <TableCell>{formatCurrency(product.price)}</TableCell>
                  <TableCell>
                    <Badge variant={product.isActive ? 'success' : 'danger'}>
                      {product.isActive ? 'Активен' : 'Неактивен'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        className="p-1 text-gray-600 hover:text-primary-600"
                        title="Редактировать"
                      >
                        <Edit className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => handleToggleActive(product.id, product.isActive)}
                        className={`p-1 ${product.isActive ? 'text-green-600' : 'text-gray-400'} hover:opacity-70`}
                        title={product.isActive ? 'Деактивировать' : 'Активировать'}
                      >
                        {product.isActive ? (
                          <ToggleRight className="w-5 h-5" />
                        ) : (
                          <ToggleLeft className="w-5 h-5" />
                        )}
                      </button>
                    </div>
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
      )}
    </div>
  )
}
