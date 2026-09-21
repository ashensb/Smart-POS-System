import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Cart Context Provider
import { CartProvider } from './context/CartContext';

// Auth
import Login from './components/auth/Login';

// Layouts
import AdminLayout from './pages/AdminLayout';
import UserLayout from './pages/UserLayout';

// Admin Components
import Dashboard from './components/admin/Dashboard';
import Categories from './components/admin/Categories';
import Products from './components/admin/Products';
import Sales from './components/admin/Sales';
import Reports from './components/admin/Reports';
import Users from './components/admin/Users';

// Cashier / User Components (6 Core Modules)
import UserDashboard from './components/user/UserDashboard';
import POSTerminal from './components/user/POSTerminal';
import TodaySales from './components/user/TodaySales';
import Returns from './components/user/Returns';
import StockLookup from './components/user/StockLookup';
import Shift from './components/user/Shift';

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="categories" element={<Categories />} />
            <Route path="products" element={<Products />} />
            <Route path="sales" element={<Sales />} />
            <Route path="reports" element={<Reports />} />
            <Route path="users" element={<Users />} />
          </Route>

          {/* Cashier Routes (6 Core Modules) */}
          <Route path="/cashier" element={<UserLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="terminal" element={<POSTerminal />} />
            <Route path="sales" element={<TodaySales />} />
            <Route path="returns" element={<Returns />} />
            <Route path="stock" element={<StockLookup />} />
            <Route path="shift" element={<Shift />} />
          </Route>

          {/* Legacy / Fallback Routes */}
          <Route path="/user/products" element={<Navigate to="/cashier/terminal" replace />} />
          <Route path="/user/*" element={<Navigate to="/cashier/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}