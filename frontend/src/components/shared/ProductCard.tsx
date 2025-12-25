import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { Product } from '@/types/catalog'
import { formatCurrency, getUnitShortLabel } from '@/utils/formatters'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
    toast.success('Добавлено в корзину')
  }

  return (
    <Link
      to={`/product/${product.id}`}
      className="group bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
    >
      {/* Image */}
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <span className="text-4xl">📦</span>
          </div>
        )}
        {!product.isActive && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-medium">Недоступен</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs text-gray-500 mb-1">{product.categoryName}</p>
        <h3 className="font-medium text-gray-900 line-clamp-2 mb-2">{product.name}</h3>
        <p className="text-xs text-gray-400 mb-2">SKU: {product.sku}</p>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(product.price)}</p>
            <p className="text-xs text-gray-500">за {getUnitShortLabel(product.unit)}</p>
          </div>
          <Button
            size="sm"
            onClick={handleAddToCart}
            disabled={!product.isActive}
          >
            <ShoppingCart className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Link>
  )
}
