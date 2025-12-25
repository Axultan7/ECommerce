import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, LogOut, Settings } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'
import NotificationBell from '@/components/shared/NotificationBell'

export default function Header() {
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuthStore()
  const itemCount = useCartStore((state) => state.getItemCount())

  const hasAdminAccess =
    user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'STOREKEEPER'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-primary-600">Shop</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/catalog" className="text-gray-600 hover:text-gray-900 transition-colors">
              Каталог
            </Link>
            {isAuthenticated && (
              <Link to="/orders" className="text-gray-600 hover:text-gray-900 transition-colors">
                Мои заказы
              </Link>
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-gray-900">
              <ShoppingCart className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <NotificationBell />

                {/* Admin link */}
                {hasAdminAccess && (
                  <Link to="/admin" className="p-2 text-gray-600 hover:text-gray-900">
                    <Settings className="w-6 h-6" />
                  </Link>
                )}

                {/* User menu */}
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-700">{user?.name}</span>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-600 hover:text-gray-900"
                    title="Выйти"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Button variant="outline" size="sm" onClick={() => navigate('/login')}>
                  Войти
                </Button>
                <Button size="sm" onClick={() => navigate('/register')}>
                  Регистрация
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
