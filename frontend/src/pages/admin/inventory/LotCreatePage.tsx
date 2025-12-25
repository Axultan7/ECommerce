import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { inventoryApi } from '@/api/inventory'
import { productsApi } from '@/api/products'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import toast from 'react-hot-toast'

const lotSchema = z.object({
  productId: z.string().min(1, 'Выберите товар'),
  quantity: z.coerce.number().positive('Количество должно быть > 0'),
  expirationDate: z.string().optional(),
  manufacturedAt: z.string().optional(),
  purchasePrice: z.coerce.number().min(0).optional(),
  supplier: z.string().optional(),
})

type LotForm = z.infer<typeof lotSchema>

export default function LotCreatePage() {
  const navigate = useNavigate()

  const { data: productsData } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => productsApi.getAllAdmin({ size: 100 }),
  })

  const createMutation = useMutation({
    mutationFn: inventoryApi.createLot,
    onSuccess: () => {
      toast.success('Партия создана')
      navigate('/admin/inventory')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка создания партии')
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LotForm>({
    resolver: zodResolver(lotSchema),
  })

  const onSubmit = (data: LotForm) => {
    createMutation.mutate({
      ...data,
      expirationDate: data.expirationDate || undefined,
      manufacturedAt: data.manufacturedAt || undefined,
      purchasePrice: data.purchasePrice || undefined,
      supplier: data.supplier || undefined,
    })
  }

  const productOptions = productsData?.content.map((p) => ({
    value: p.id,
    label: `${p.name} (${p.sku})`,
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
          <CardTitle>Приход товара</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Select
              id="productId"
              label="Товар"
              options={productOptions}
              placeholder="Выберите товар"
              error={errors.productId?.message}
              {...register('productId')}
            />

            <Input
              id="quantity"
              type="number"
              step="0.001"
              label="Количество"
              placeholder="0"
              error={errors.quantity?.message}
              {...register('quantity')}
            />

            <Input
              id="expirationDate"
              type="date"
              label="Срок годности"
              {...register('expirationDate')}
            />

            <Input
              id="manufacturedAt"
              type="date"
              label="Дата производства"
              {...register('manufacturedAt')}
            />

            <Input
              id="purchasePrice"
              type="number"
              step="0.01"
              label="Закупочная цена"
              placeholder="0.00"
              {...register('purchasePrice')}
            />

            <Input
              id="supplier"
              label="Поставщик"
              placeholder="Название поставщика"
              {...register('supplier')}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Отмена
              </Button>
              <Button type="submit" isLoading={createMutation.isPending}>
                Создать
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
