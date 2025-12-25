import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCartStore, CartItem } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { formatCurrency, getUnitShortLabel } from '@/utils/formatters'
import Button from '@/components/ui/Button'

function CartItemRow({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCartStore()
  const { product, quantity } = item

  const isPiece = product.unit === 'PIECE'
  const step = isPiece ? 1 : 0.1
  const minQuantity = isPiece ? 1 : 0.1

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta
    if (newQuantity >= minQuantity) {
      updateQuantity(product.id, isPiece ? Math.round(newQuantity) : Number(newQuantity.toFixed(1)))
    }
  }

  return (
    <div className="flex items-center gap-4 py-4 border-b border-gray-200">
      {/* Image */}
      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <span className="text-2xl">📦</span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link
          to={`/product/${product.id}`}
          className="font-medium text-gray-900 hover:text-primary-600 line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="text-sm text-gray-500">
          {formatCurrency(product.price)} / {getUnitShortLabel(product.unit)}
        </p>
      </div>

      {/* Quantity */}
      <div className="flex items-center border border-gray-300 rounded-lg">
        <button
          onClick={() => handleQuantityChange(-step)}
          disabled={quantity <= minQuantity}
          className="p-2 hover:bg-gray-100 disabled:opacity-50"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="px-3 py-1 min-w-[50px] text-center text-sm">
          {isPiece ? quantity : quantity.toFixed(1)}
        </span>
        <button onClick={() => handleQuantityChange(step)} className="p-2 hover:bg-gray-100">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Subtotal */}
      <div className="w-24 text-right font-medium text-gray-900">
        {formatCurrency(product.price * quantity)}
      </div>

      {/* Remove */}
      <button
        onClick={() => removeItem(product.id)}
        className="p-2 text-gray-400 hover:text-red-500"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  )
}

export default function CartPage() {
  const navigate = useNavigate()
  const { items, getTotal, clear } = useCartStore()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Корзина пуста</h1>
        <p className="text-gray-500 mb-6">Добавьте товары из каталога</p>
        <Link to="/catalog">
          <Button>Перейти в каталог</Button>
        </Link>
      </div>
    )
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Корзина</h1>
        <button onClick={clear} className="text-sm text-red-600 hover:text-red-700">
          Очистить корзину
        </button>
      </div>

      {/* Items */}
      <div className="bg-white rounded-lg border border-gray-200 mb-6">
        <div className="px-6">
          {items.map((item) => (
            <CartItemRow key={item.product.id} item={item} />
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-lg text-gray-600">Итого:</span>
          <span className="text-2xl font-bold text-gray-900">{formatCurrency(getTotal())}</span>
        </div>
        <Button size="lg" className="w-full" onClick={handleCheckout}>
          {isAuthenticated ? 'Оформить заказ' : 'Войти для оформления'}
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </div>
  )
}
