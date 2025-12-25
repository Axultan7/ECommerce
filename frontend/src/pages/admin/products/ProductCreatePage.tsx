import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { productsApi } from '@/api/products'
import { categoriesApi } from '@/api/categories'
import { UNIT_OPTIONS } from '@/utils/constants'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import toast from 'react-hot-toast'

const productSchema = z.object({
  sku: z.string().min(3, 'SKU минимум 3 символа').regex(/^[A-Z0-9-]+$/, 'SKU: только A-Z, 0-9, -'),
  name: z.string().min(1, 'Введите название'),
  categoryId: z.string().min(1, 'Выберите категорию'),
  unit: z.string().optional(),
  price: z.coerce.number().min(0, 'Цена >= 0'),
  costPrice: z.coerce.number().min(0, 'Себестоимость >= 0').optional(),
  description: z.string().optional(),
  reorderPoint: z.coerce.number().min(0, 'Точка дозаказа >= 0'),
  isActive: z.boolean().default(true),
})

type ProductForm = z.infer<typeof productSchema>

export default function ProductCreatePage() {
  const navigate = useNavigate()

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
  })

  const createMutation = useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      toast.success('Товар создан')
      navigate('/admin/products')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка создания товара')
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      isActive: true,
      reorderPoint: 0,
    },
  })

  const onSubmit = (data: ProductForm) => {
    createMutation.mutate({
      ...data,
      unit: data.unit as any || undefined,
    })
  }

  const categoryOptions = categoriesData?.content.map((c) => ({
    value: c.id,
    label: c.name,
  })) || []

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Назад
      </button>

      <Card>
        <CardHeader>
          <CardTitle>Новый товар</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="sku"
                label="SKU"
                placeholder="PRODUCT-001"
                error={errors.sku?.message}
                {...register('sku')}
              />
              <Input
                id="name"
                label="Название"
                placeholder="Название товара"
                error={errors.name?.message}
                {...register('name')}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Select
                id="categoryId"
                label="Категория"
                options={categoryOptions}
                placeholder="Выберите категорию"
                error={errors.categoryId?.message}
                {...register('categoryId')}
              />
              <Select
                id="unit"
                label="Единица измерения"
                options={UNIT_OPTIONS}
                placeholder="Из категории"
                {...register('unit')}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                id="price"
                type="number"
                step="0.01"
                label="Цена продажи"
                placeholder="0.00"
                error={errors.price?.message}
                {...register('price')}
              />
              <Input
                id="costPrice"
                type="number"
                step="0.01"
                label="Себестоимость"
                placeholder="0.00"
                {...register('costPrice')}
              />
            </div>

            <Input
              id="reorderPoint"
              type="number"
              step="0.001"
              label="Точка дозаказа"
              placeholder="0"
              error={errors.reorderPoint?.message}
              {...register('reorderPoint')}
            />

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Описание
              </label>
              <textarea
                id="description"
                rows={3}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Описание товара..."
                {...register('description')}
              />
            </div>

            <label className="flex items-center">
              <input
                type="checkbox"
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                {...register('isActive')}
              />
              <span className="ml-2 text-sm text-gray-700">Активен</span>
            </label>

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
