import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { categoriesApi } from '@/api/categories'
import { cn } from '@/utils/cn'

interface CategoryListProps {
  selectedId?: string
  className?: string
}

export default function CategoryList({ selectedId, className }: CategoryListProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
  })

  if (isLoading) {
    return (
      <div className={cn('space-y-2', className)}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 bg-gray-200 rounded animate-pulse" />
        ))}
      </div>
    )
  }

  const categories = data?.content || []

  return (
    <nav className={cn('space-y-1', className)}>
      <Link
        to="/catalog"
        className={cn(
          'block px-3 py-2 rounded-lg text-sm font-medium transition-colors',
          !selectedId
            ? 'bg-primary-50 text-primary-700'
            : 'text-gray-700 hover:bg-gray-100'
        )}
      >
        Все товары
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          to={`/catalog/${category.id}`}
          className={cn(
            'block px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            selectedId === category.id
              ? 'bg-primary-50 text-primary-700'
              : 'text-gray-700 hover:bg-gray-100'
          )}
        >
          {category.name}
        </Link>
      ))}
    </nav>
  )
}
