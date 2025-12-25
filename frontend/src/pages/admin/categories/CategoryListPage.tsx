import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { categoriesApi } from '@/api/categories'
import { getUnitLabel } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import { Table, TableHeader, TableBody, TableRow, TableCell } from '@/components/ui/Table'
import { PageSpinner } from '@/components/ui/Spinner'
import toast from 'react-hot-toast'

export default function CategoryListPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
  })

  const deleteMutation = useMutation({
    mutationFn: categoriesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success('Категория удалена')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления')
    },
  })

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Удалить категорию "${name}"?`)) {
      deleteMutation.mutate(id)
    }
  }

  if (isLoading) {
    return <PageSpinner />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Категории</h1>
        <Link to="/admin/categories/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Добавить категорию
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell header>Название</TableCell>
              <TableCell header>Единица измерения</TableCell>
              <TableCell header>Описание</TableCell>
              <TableCell header>Действия</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.content.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">{category.name}</TableCell>
                <TableCell>{getUnitLabel(category.defaultUnit)}</TableCell>
                <TableCell className="text-gray-500">
                  {category.description || '—'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/categories/${category.id}/edit`}
                      className="p-1 text-gray-600 hover:text-primary-600"
                      title="Редактировать"
                    >
                      <Edit className="w-5 h-5" />
                    </Link>
                    <button
                      onClick={() => handleDelete(category.id, category.name)}
                      className="p-1 text-gray-600 hover:text-red-600"
                      title="Удалить"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
