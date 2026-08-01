import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import StoreLayout from './components/layout/StoreLayout'
import AdminLayout from './components/layout/AdminLayout'
import AuthLayout from './pages/auth/AuthLayout'
import { RequireAdmin, RequireAuth, RedirectIfAuthenticated } from './components/common/ProtectedRoute'
import { PageLoader } from './components/common/Loader'

// -------------------------------- storefront --------------------------------
const Home = lazy(() => import('./pages/shop/Home'))
const Shop = lazy(() => import('./pages/shop/Shop'))
const Categories = lazy(() => import('./pages/shop/Categories'))
const ProductDetail = lazy(() => import('./pages/shop/ProductDetail'))
const Cart = lazy(() => import('./pages/shop/Cart'))
const Checkout = lazy(() => import('./pages/shop/Checkout'))
const OrderSuccess = lazy(() => import('./pages/shop/OrderSuccess'))
const Orders = lazy(() => import('./pages/shop/Orders'))
const OrderDetail = lazy(() => import('./pages/shop/OrderDetail'))
const Wishlist = lazy(() => import('./pages/shop/Wishlist'))
const Account = lazy(() => import('./pages/shop/Account'))
const NotFound = lazy(() => import('./pages/NotFound'))

// ----------------------------------- auth -----------------------------------
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const VerifyOtp = lazy(() => import('./pages/auth/VerifyOtp'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'))

// ----------------------------------- admin ----------------------------------
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'))
const AdminProductForm = lazy(() => import('./pages/admin/AdminProductForm'))
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ------------------------------ storefront ------------------------------ */}
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="categories" element={<Categories />} />
          <Route path="product/:slug" element={<ProductDetail />} />

          <Route element={<RequireAuth />}>
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-success/:id" element={<OrderSuccess />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="account" element={<Account />} />
          </Route>
        </Route>

        {/* --------------------------------- auth --------------------------------- */}
        <Route element={<AuthLayout />}>
          <Route
            path="login"
            element={
              <RedirectIfAuthenticated>
                <Login />
              </RedirectIfAuthenticated>
            }
          />
          <Route
            path="register"
            element={
              <RedirectIfAuthenticated>
                <Register />
              </RedirectIfAuthenticated>
            }
          />
          <Route path="verify-otp" element={<VerifyOtp />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
        </Route>

        {/* -------------------------------- admin --------------------------------- */}
        <Route element={<RequireAdmin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id/edit" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
        </Route>

        <Route path="404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  )
}
