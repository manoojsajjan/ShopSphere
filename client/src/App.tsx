
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import { CartProvider } from "./context/CartContext";
import CartPage from "./pages/CartPage";
import { WishlistProvider } from "./context/WishlistContext";
import WishlistPage from "./pages/WishlistPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import { AuthProvider } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import MyOrdersPage from "./pages/MyOrdersPage";
import BecomeSellerPage from "./pages/BecomeSellerPage";
import AdminSellerApplicationsPage from "./pages/AdminSellerApplicationsPage";
import AboutPage from "./pages/AboutPage";
import CategoriesPage from "./pages/CategoriesPage";
import SellerDashboardPage from "./pages/SellerDashboardPage";
import SellerProductsPage from "./pages/SellerProductsPage";
import SellerProductFormPage from "./pages/SellerProductFormPage";
import AdminProductApprovalsPage from "./pages/AdminProductApprovalsPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import SellerOrdersPage from "./pages/SellerOrdersPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import Footer from "./components/Footer";

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
          <BrowserRouter>
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              {/* <Route path="/products" element={<ProductsPage />} /> */}
              <Route path="/products/:id" element={<ProductDetailsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-success" element={<OrderSuccessPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/register" element={<AuthPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/my-orders" element={<MyOrdersPage />} />
              <Route path="/become-seller" element={<BecomeSellerPage />} />
              <Route
                path="/admin/seller-applications"
                element={<AdminSellerApplicationsPage />}
              />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route
                path="/seller/dashboard"
                element={<SellerDashboardPage />}
              />

              <Route
                path="/seller/products"
                element={<SellerProductsPage />}
              />

              <Route
                path="/seller/products/new"
                element={<SellerProductFormPage />}
              />

              <Route
                path="/seller/products/edit/:id"
                element={<SellerProductFormPage />}
              />
              <Route
                path="/admin/products"
                element={<AdminProductApprovalsPage />}
              />
              <Route
                path="/admin/dashboard"
                element={<AdminDashboardPage />}
              />
              <Route
                path="/seller/orders"
                element={<SellerOrdersPage />}
              />
              <Route
                path="/admin/users"
                element={<AdminUsersPage />}
              />
            </Routes>
         <Footer/>
          </BrowserRouter>
        </CartProvider>

      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;
