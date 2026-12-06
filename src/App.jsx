import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import AdminLayout from './components/layout/AdminLayout.jsx';
import GuestLayout from './components/layout/GuestLayout.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { StoreProvider } from './context/StoreContext.jsx';
import { AdminBrandsPage, AdminCategoriesPage } from './pages/admin/AdminCatalogPages.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import {
  AdminContentPage,
  AdminCouponsPage,
  AdminReviewsPage,
  AdminSettingsPage,
} from './pages/admin/AdminMarketingPages.jsx';
import { AdminInventoryPage, AdminOrdersPage } from './pages/admin/AdminOperationsPages.jsx';
import AdminProductsPage from './pages/admin/AdminProductsPage.jsx';
import BundleBuilderPage from './pages/guest/BundleBuilderPage.jsx';
import CartPage from './pages/guest/CartPage.jsx';
import CheckoutPage from './pages/guest/CheckoutPage.jsx';
import ComparePage from './pages/guest/ComparePage.jsx';
import DealsPage from './pages/guest/DealsPage.jsx';
import DiscoverPage from './pages/guest/DiscoverPage.jsx';
import HomePage from './pages/guest/HomePage.jsx';
import { AboutPage, ContactPage, FaqPage } from './pages/guest/InfoPages.jsx';
import LifestylePage from './pages/guest/LifestylePage.jsx';
import OrderConfirmationPage from './pages/guest/OrderConfirmationPage.jsx';
import ProductDetailsPage from './pages/guest/ProductDetailsPage.jsx';
import ProductListingPage from './pages/guest/ProductListingPage.jsx';
import WishlistPage from './pages/guest/WishlistPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-mono text-sm font-bold text-blue-600">404</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-950">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you requested does not exist on NEXORA.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-blue-600"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Guest / Public Storefront (No Login Required) */}
            <Route element={<GuestLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductListingPage />} />
              <Route path="/products/:slug" element={<ProductDetailsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/lifestyle" element={<LifestylePage />} />
              <Route path="/bundle-builder" element={<BundleBuilderPage />} />
              <Route path="/discover" element={<DiscoverPage />} />
              <Route path="/deals" element={<DealsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin Auth */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Dashboard */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="brands" element={<AdminBrandsPage />} />
              <Route path="inventory" element={<AdminInventoryPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="coupons" element={<AdminCouponsPage />} />
              <Route path="content" element={<AdminContentPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </StoreProvider>
    </AuthProvider>
  );
}
