import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminProducts from "./AdminProducts";
import AdminOrders from "./AdminOrders";
import AdminPayments from "./AdminPayments";
import AdminCategories from "./AdminCategories";
import AdminAddresses from "./AdminAddresses";
import RequireAdmin from "./RequireAdmin";
import AdminNotFound from "./AdminNotFound";
import AdminAnalytics from "./AdminAnalytics";

export default function AdminRouter() {
  return (
    <RequireAdmin>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="addresses" element={<AdminAddresses />} />
          <Route path="*" element={<AdminNotFound />} />
        </Route>
      </Routes>
    </RequireAdmin>
  );
}
