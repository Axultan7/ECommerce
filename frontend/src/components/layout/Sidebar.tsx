import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Tags,
  Warehouse,
  ShoppingBag,
  Bell,
  ChevronLeft,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils/cn'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const user = useAuthStore((state) => state.user)

  const navItems = [
    {
      to: '/admin',
      icon: LayoutDashboard,
      label: 'Дашборд',
      end: true,
      roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'],
    },
    {
      to: '/admin/products',
      icon: Package,
      label: 'Товары',
      roles: ['ADMIN'],
    },
    {
      to: '/admin/categories',
      icon: Tags,
      label: 'Категории',
      roles: ['ADMIN'],
    },
    {
      to: '/admin/inventory',
      icon: Warehouse,
      label: 'Склад',
      roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'],
    },
    {
      to: '/admin/orders',
      icon: ShoppingBag,
      label: 'Заказы',
      roles: ['ADMIN', 'MANAGER'],
    },
    {
      to: '/admin/notifications/settings',
      icon: Bell,
      label: 'Уведомления',
      roles: ['ADMIN', 'MANAGER'],
    },
  ]

  const filteredItems = navItems.filter((item) =>
    item.roles.includes(user?.role || '')
  )

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <NavLink to="/admin" className="text-xl font-bold text-primary-600">
              Admin Panel
            </NavLink>
            <button
              onClick={onClose}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {filteredItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  )
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="px-4 py-4 border-t border-gray-200">
            <NavLink
              to="/"
              className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              <ChevronLeft className="w-5 h-5 mr-3" />
              Вернуться в магазин
            </NavLink>
          </div>
        </div>
      </aside>
    </>
  )
}
