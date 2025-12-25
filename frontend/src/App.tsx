import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

import StoreLayout from '@/components/layout/StoreLayout'
import AdminLayout from '@/components/layout/AdminLayout'
import ProtectedRoute from '@/routes/ProtectedRoute'
import RoleRoute from '@/routes/RoleRoute'

import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'

import HomePage from '@/pages/store/HomePage'
import CatalogPage from '@/pages/store/CatalogPage'
import ProductPage from '@/pages/store/ProductPage'
import CartPage from '@/pages/store/CartPage'
import CheckoutPage from '@/pages/store/CheckoutPage'
import OrdersPage from '@/pages/store/OrdersPage'
import OrderDetailsPage from '@/pages/store/OrderDetailsPage'

import DashboardPage from '@/pages/admin/DashboardPage'
import ProductListPage from '@/pages/admin/products/ProductListPage'
import ProductCreatePage from '@/pages/admin/products/ProductCreatePage'
import ProductEditPage from '@/pages/admin/products/ProductEditPage'
import CategoryListPage from '@/pages/admin/categories/CategoryListPage'
import CategoryFormPage from '@/pages/admin/categories/CategoryFormPage'
import InventoryPage from '@/pages/admin/inventory/InventoryPage'
import LotCreatePage from '@/pages/admin/inventory/LotCreatePage'
import AdjustmentPage from '@/pages/admin/inventory/AdjustmentPage'
import AdminOrderListPage from '@/pages/admin/orders/OrderListPage'
import AdminOrderDetailsPage from '@/pages/admin/orders/OrderDetailsPage'
import NotificationSettingsPage from '@/pages/admin/notifications/NotificationSettingsPage'

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  return (
    <Routes>
      {/* Auth routes */}
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
      <Route path="/register" element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />} />

      {/* Store routes */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/catalog/:categoryId" element={<CatalogPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailsPage />} />
        </Route>
      </Route>

      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={['ADMIN', 'MANAGER', 'STOREKEEPER']}>
              <AdminLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />

        {/* Products - Admin only */}
        <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
          <Route path="products" element={<ProductListPage />} />
          <Route path="products/new" element={<ProductCreatePage />} />
          <Route path="products/:id/edit" element={<ProductEditPage />} />
          <Route path="categories" element={<CategoryListPage />} />
          <Route path="categories/new" element={<CategoryFormPage />} />
          <Route path="categories/:id/edit" element={<CategoryFormPage />} />
        </Route>

        {/* Inventory - Admin, Manager, Storekeeper */}
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="inventory/lots/new" element={<LotCreatePage />} />
        <Route path="inventory/adjust" element={<AdjustmentPage />} />

        {/* Orders - Admin, Manager */}
        <Route element={<RoleRoute allowedRoles={['ADMIN', 'MANAGER']} />}>
          <Route path="orders" element={<AdminOrderListPage />} />
          <Route path="orders/:id" element={<AdminOrderDetailsPage />} />
          <Route path="notifications/settings" element={<NotificationSettingsPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
