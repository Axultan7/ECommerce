import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { ordersApi } from '@/api/orders'
import { useCartStore } from '@/store/cartStore'
import { formatCurrency, getUnitShortLabel } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import toast from 'react-hot-toast'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, getTotal, clear } = useCartStore()
  const [isPaying, setIsPaying] = useState(false)

  const createOrderMutation = useMutation({
    mutationFn: ordersApi.create,
  })

  const payOrderMutation = useMutation({
    mutationFn: ordersApi.pay,
  })

  const handlePlaceOrder = async () => {
    if (items.length === 0) return

    setIsPaying(true)
    try {
      const order = await createOrderMutation.mutateAsync({
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      })

      await payOrderMutation.mutateAsync(order.id)

      clear()
      toast.success('Заказ успешно оформлен!')
      navigate(`/orders/${order.id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка оформления заказа')
    } finally {
      setIsPaying(false)
    }
  }

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Оформление заказа</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Товары в заказе</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden">
                        {item.product.images && item.product.images.length > 0 ? (
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            📦
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{item.product.name}</p>
                        <p className="text-sm text-gray-500">
                          {item.quantity} {getUnitShortLabel(item.product.unit)} ×{' '}
                          {formatCurrency(item.product.price)}
                        </p>
                      </div>
                    </div>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(item.product.price * item.quantity)}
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
              <CardTitle>Сумма заказа</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Товары ({items.length})</span>
                  <span>{formatCurrency(getTotal())}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Доставка</span>
                  <span className="text-green-600">Бесплатно</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-lg">
                  <span>Итого</span>
                  <span>{formatCurrency(getTotal())}</span>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={handlePlaceOrder}
                isLoading={isPaying}
              >
                Оплатить заказ
              </Button>

              <p className="mt-4 text-xs text-gray-500 text-center">
                Нажимая кнопку, вы соглашаетесь с условиями покупки
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
