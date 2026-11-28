import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartWishlistProvider } from './context/CartWishlistContext';

// Customer Layout & Storefront (eagerly loaded for instant first paint)
import CustomerLayout from './layouts/CustomerLayout';
import StorePage from './pages/store/StorePage';

// Secondary Customer Pages (lazy-loaded)
const WishlistPage = lazy(() => import('./pages/customer/WishlistPage'));
const MyOrdersPage = lazy(() => import('./pages/customer/MyOrdersPage'));
const CustomerProfilePage = lazy(() => import('./pages/customer/CustomerProfilePage'));

// Admin Dashboard & Pages (code-split into separate chunks)
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const ProductsPage = lazy(() => import('./pages/admin/ProductsPage'));
const CategoriesPage = lazy(() => import('./pages/admin/CategoriesPage'));
const OrdersPage = lazy(() => import('./pages/admin/OrdersPage'));
const UsersPage = lazy(() => import('./pages/admin/UsersPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));

function PageLoader() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-[#f0f1f4] dark:bg-[#16161e]">
            <div className="w-8 h-8 border-4 border-blue-600 dark:border-[#7aa2f7] border-t-transparent rounded-full animate-spin" />
        </div>
    );
}

export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <CartWishlistProvider>
                    <BrowserRouter>
                        <Suspense fallback={<PageLoader />}>
                            <Routes>
                                {/* Customer Storefront Routes */}
                                <Route element={<CustomerLayout />}>
                                    <Route path="/" element={<StorePage />} />
                                    <Route path="/wishlist" element={<WishlistPage />} />
                                    <Route path="/my-orders" element={<MyOrdersPage />} />
                                    <Route path="/profile" element={<CustomerProfilePage />} />
                                </Route>

                                {/* Admin Login */}
                                <Route path="/admin/login" element={<AdminLoginPage />} />

                                {/* Protected Admin Dashboard */}
                                <Route
                                    path="/admin"
                                    element={
                                        <ProtectedRoute>
                                            <AdminLayout />
                                        </ProtectedRoute>
                                    }>
                                    <Route index element={<DashboardPage />} />
                                    <Route path="products" element={<ProductsPage />} />
                                    <Route path="categories" element={<CategoriesPage />} />
                                    <Route path="orders" element={<OrdersPage />} />
                                    <Route path="users" element={<UsersPage />} />
                                    <Route path="settings" element={<SettingsPage />} />
                                </Route>

                                {/* Fallback */}
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </Suspense>
                    </BrowserRouter>
                </CartWishlistProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}
