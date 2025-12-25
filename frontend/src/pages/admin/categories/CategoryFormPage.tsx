import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { categoriesApi } from '@/api/categories'
import { UNIT_OPTIONS } from '@/utils/constants'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { PageSpinner } from '@/components/ui/Spinner'
import toast from 'react-hot-toast'

const categorySchema = z.object({
  name: z.string().min(1, 'Введите название'),
  defaultUnit: z.string().min(1, 'Выберите единицу измерения'),
  description: z.string().optional(),
})

type CategoryForm = z.infer<typeof categorySchema>

export default function CategoryFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const { data: category, isLoading } = useQuery({
    queryKey: ['category', id],
    queryFn: () => categoriesApi.getById(id!),
    enabled: isEdit,
  })

  const createMutation = useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success('Категория создана')
      navigate('/admin/categories')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка создания')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: CategoryForm) => categoriesApi.update(id!, data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success('Категория обновлена')
      navigate('/admin/categories')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка обновления')
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    values: category
      ? {
          name: category.name,
          defaultUnit: category.defaultUnit,
          description: category.description || '',
        }
      : undefined,
  })

  if (isEdit && isLoading) {
    return <PageSpinner />
  }

  const onSubmit = (data: CategoryForm) => {
    if (isEdit) {
      updateMutation.mutate(data)
    } else {
      createMutation.mutate(data as any)
    }
  }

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
          <CardTitle>{isEdit ? 'Редактирование категории' : 'Новая категория'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="name"
              label="Название"
              placeholder="Название категории"
              error={errors.name?.message}
              {...register('name')}
            />

            <Select
              id="defaultUnit"
              label="Единица измерения по умолчанию"
              options={UNIT_OPTIONS}
              placeholder="Выберите единицу"
              error={errors.defaultUnit?.message}
              {...register('defaultUnit')}
            />

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Описание
              </label>
              <textarea
                id="description"
                rows={3}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Описание категории..."
                {...register('description')}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Отмена
              </Button>
              <Button
                type="submit"
                isLoading={createMutation.isPending || updateMutation.isPending}
              >
                {isEdit ? 'Сохранить' : 'Создать'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
