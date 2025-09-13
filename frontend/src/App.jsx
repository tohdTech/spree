
import './App.css';
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { UserProvider, useUser } from './contexts/UserContext';
import AdminRouter from './admin/AdminRouter';
import LoginRedirect from './pages/LoginRedirect';
import Navigation from "./pages/Navigation";
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ProductList from './components/ProductList.jsx';
import ProductDetail from './components/ProductDetail.jsx';
import Cart from './components/Cart.jsx';
import ProfilePage from './pages/Profile.jsx';
import ProtectedRoute from './utils/ProtectedRoute.jsx';
import Checkout from './components/Checkout.jsx';
import Orders from './components/Orders.jsx';
import Payment from './components/Payment.jsx';
// removed unused getCurrentUser import

function UserTypeRedirector() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin, user, loading } = useUser();

  useEffect(() => {
    if (!loading && user && ["/", "/login", "/login-redirect", "/profile"].includes(location.pathname)) {
      if (isAdmin) {
        if (!location.pathname.startsWith("/admin")) {
          navigate("/admin/dashboard", { replace: true });
        }
      } else {
        if (location.pathname.startsWith("/admin")) {
          navigate("/", { replace: true });
        }
      }
    }
  }, [location.pathname, navigate, isAdmin, user, loading]);

  return null;
}

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <UserTypeRedirector />
        <Navigation />
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/login-redirect" element={<LoginRedirect />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path='/checkout' element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path='/orders' element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path='/payment' element={<ProtectedRoute><Payment /></ProtectedRoute>} />
          {/* Admin routes */}
          <Route path="/admin/*" element={<ProtectedRoute><AdminRouter /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
