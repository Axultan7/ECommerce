import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { inventoryApi } from '@/api/inventory'
import { productsApi } from '@/api/products'
import { formatQuantity } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import toast from 'react-hot-toast'

const adjustmentSchema = z.object({
  lotId: z.string().min(1, 'Выберите партию'),
  newQuantity: z.coerce.number().min(0, 'Количество >= 0'),
  reason: z.string().optional(),
})

type AdjustmentForm = z.infer<typeof adjustmentSchema>

export default function AdjustmentPage() {
  const navigate = useNavigate()
  const [selectedProductId, setSelectedProductId] = useState<string>('')

  const { data: productsData } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => productsApi.getAllAdmin({ size: 100 }),
  })

  const { data: stockData } = useQuery({
    queryKey: ['product-stock', selectedProductId],
    queryFn: () => inventoryApi.getProductStock(selectedProductId),
    enabled: !!selectedProductId,
  })

  const adjustMutation = useMutation({
    mutationFn: inventoryApi.adjustStock,
    onSuccess: (data) => {
      toast.success(
        `Корректировка выполнена: ${data.previousQuantity} → ${data.newQuantity} (${data.adjustment > 0 ? '+' : ''}${data.adjustment})`
      )
      navigate('/admin/inventory')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка корректировки')
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdjustmentForm>({
    resolver: zodResolver(adjustmentSchema),
  })

  const onSubmit = (data: AdjustmentForm) => {
    adjustMutation.mutate({
      ...data,
      reason: data.reason || undefined,
    })
  }

  const productOptions = productsData?.content.map((p) => ({
    value: p.id,
    label: `${p.name} (${p.sku})`,
  })) || []

  const lotOptions = stockData?.lots.map((lot) => ({
    value: lot.lotId,
    label: `${formatQuantity(lot.quantity, stockData.unit)} - ${lot.expirationDate || 'Без срока'}`,
  })) || []

  return (
    <div className="max-w-xl">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Назад
      </button>

      <Card>
        <CardHeader>
          <CardTitle>Корректировка остатков</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Товар</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Выберите товар</option>
                {productOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Select
              id="lotId"
              label="Партия"
              options={lotOptions}
              placeholder="Сначала выберите товар"
              disabled={!selectedProductId}
              error={errors.lotId?.message}
              {...register('lotId')}
            />

            <Input
              id="newQuantity"
              type="number"
              step="0.001"
              label="Новое количество"
              placeholder="0"
              error={errors.newQuantity?.message}
              {...register('newQuantity')}
            />

            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
                Причина
              </label>
              <textarea
                id="reason"
                rows={2}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Например: Инвентаризация"
                {...register('reason')}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Отмена
              </Button>
              <Button type="submit" isLoading={adjustMutation.isPending}>
                Применить
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
