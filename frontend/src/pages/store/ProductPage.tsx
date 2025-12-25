import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ShoppingCart, Minus, Plus, ArrowLeft } from 'lucide-react'
import { productsApi } from '@/api/products'
import { useCartStore } from '@/store/cartStore'
import { formatCurrency, getUnitShortLabel } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'
import toast from 'react-hot-toast'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore((state) => state.addItem)

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsApi.getById(id!),
    enabled: !!id,
  })

  if (isLoading) {
    return <PageSpinner />
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Товар не найден</h1>
        <Link to="/catalog" className="text-primary-600 hover:text-primary-700">
          Вернуться в каталог
        </Link>
      </div>
    )
  }

  const isPiece = product.unit === 'PIECE'
  const step = isPiece ? 1 : 0.1
  const minQuantity = isPiece ? 1 : 0.1

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta
    if (newQuantity >= minQuantity) {
      setQuantity(isPiece ? Math.round(newQuantity) : Number(newQuantity.toFixed(1)))
    }
  }

  const handleAddToCart = () => {
    addItem(product, quantity)
    toast.success('Добавлено в корзину')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <Link
        to="/catalog"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Назад в каталог
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image */}
        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <span className="text-8xl">📦</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-sm text-gray-500 mb-2">{product.categoryName}</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
          <p className="text-sm text-gray-500 mb-4">SKU: {product.sku}</p>

          <div className="mb-6">
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(product.price)}</p>
            <p className="text-sm text-gray-500">за {getUnitShortLabel(product.unit)}</p>
          </div>

          {product.description && (
            <div className="mb-6">
              <h2 className="font-semibold text-gray-900 mb-2">Описание</h2>
              <p className="text-gray-600">{product.description}</p>
            </div>
          )}

          {/* Quantity selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Количество</label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => handleQuantityChange(-step)}
                  disabled={quantity <= minQuantity}
                  className="p-2 hover:bg-gray-100 disabled:opacity-50"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="px-4 py-2 min-w-[60px] text-center">
                  {isPiece ? quantity : quantity.toFixed(1)}
                </span>
                <button
                  onClick={() => handleQuantityChange(step)}
                  className="p-2 hover:bg-gray-100"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <span className="text-gray-500">{getUnitShortLabel(product.unit)}</span>
            </div>
          </div>

          {/* Total */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Итого:</span>
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(product.price * quantity)}
              </span>
            </div>
          </div>

          {/* Add to cart */}
          <Button
            size="lg"
            className="w-full"
            onClick={handleAddToCart}
            disabled={!product.isActive}
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            {product.isActive ? 'Добавить в корзину' : 'Нет в наличии'}
          </Button>
        </div>
      </div>
    </div>
  )
}
