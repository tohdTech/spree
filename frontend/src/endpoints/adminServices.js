// --- ADMIN API HELPERS ---
// All endpoints require Authorization: Bearer <access_token> and is_staff: true
import { api } from './auth';

// --- Helper for FormData (null/undefined check) ---
function buildFormData(obj) {
  const formData = new FormData();
  Object.keys(obj).forEach(key => {
    if (obj[key] != null) {
      formData.append(key, obj[key]);
    }
  });
  return formData;
}

// --- Admin Products ---
export async function adminFetchProducts(params = {}) {
  const { data } = await api.get('/api/admin/products/', { params });
  return data;
}
export async function adminCreateProduct(productData) {
  // Use FormData if file/image, else send as JSON
  const formData = buildFormData(productData);
  const { data } = await api.post('/api/admin/products/', formData);
  return data;
}
export async function adminGetProduct(id) {
  const { data } = await api.get(`/api/admin/products/${id}/`);
  return data;
}
export async function adminUpdateProduct(id, productData) {
  const formData = buildFormData(productData);
  const { data } = await api.put(`/api/admin/products/${id}/`, formData);
  return data;
}
export async function adminPatchProduct(id, productData) {
  const { data } = await api.patch(`/api/admin/products/${id}/`, productData);
  return data;
}
export async function adminDeleteProduct(id) {
  await api.delete(`/api/admin/products/${id}/`);
  return { success: true };
}

// --- Admin Orders ---
export async function adminFetchOrders(params = {}) {
  const { data } = await api.get('/api/admin/orders/', { params });
  return data;
}
export async function adminCreateOrder(orderData) {
  const { data } = await api.post('/api/admin/orders/', orderData);
  return data;
}
export async function adminGetOrder(id) {
  const { data } = await api.get(`/api/admin/orders/${id}/`);
  return data;
}
export async function adminUpdateOrder(id, orderData) {
  const { data } = await api.put(`/api/admin/orders/${id}/`, orderData);
  return data;
}
export async function adminPatchOrder(id, orderData) {
  const { data } = await api.patch(`/api/admin/orders/${id}/`, orderData);
  return data;
}
export async function adminDeleteOrder(id) {
  await api.delete(`/api/admin/orders/${id}/`);
  return { success: true };
}

// --- Admin Payments ---
export async function adminFetchPayments(params = {}) {
  const { data } = await api.get('/api/admin/payments/', { params });
  return data;
}
export async function adminCreatePayment(paymentData) {
  const { data } = await api.post('/api/admin/payments/', paymentData);
  return data;
}
export async function adminGetPayment(id) {
  const { data } = await api.get(`/api/admin/payments/${id}/`);
  return data;
}
export async function adminUpdatePayment(id, paymentData) {
  const { data } = await api.put(`/api/admin/payments/${id}/`, paymentData);
  return data;
}
export async function adminPatchPayment(id, paymentData) {
  const { data } = await api.patch(`/api/admin/payments/${id}/`, paymentData);
  return data;
}
export async function adminDeletePayment(id) {
  await api.delete(`/api/admin/payments/${id}/`);
  return { success: true };
}

// --- Admin Categories ---
export async function adminFetchCategories(params = {}) {
  const { data } = await api.get('/api/admin/categories/', { params });
  return data;
}
export async function adminCreateCategory(categoryData) {
  const { data } = await api.post('/api/admin/categories/', categoryData);
  return data;
}
export async function adminGetCategory(id) {
  const { data } = await api.get(`/api/admin/categories/${id}/`);
  return data;
}
export async function adminUpdateCategory(id, categoryData) {
  const { data } = await api.put(`/api/admin/categories/${id}/`, categoryData);
  return data;
}
export async function adminPatchCategory(id, categoryData) {
  const { data } = await api.patch(`/api/admin/categories/${id}/`, categoryData);
  return data;
}
export async function adminDeleteCategory(id) {
  await api.delete(`/api/admin/categories/${id}/`);
  return { success: true };
}

// --- Admin Addresses ---
export async function adminFetchAddresses(params = {}) {
  const { data } = await api.get('/api/admin/addresses/', { params });
  return data;
}
export async function adminCreateAddress(addressData) {
  const { data } = await api.post('/api/admin/addresses/', addressData);
  return data;
}
export async function adminGetAddress(id) {
  const { data } = await api.get(`/api/admin/addresses/${id}/`);
  return data;
}
export async function adminUpdateAddress(id, addressData) {
  const { data } = await api.put(`/api/admin/addresses/${id}/`, addressData);
  return data;
}
export async function adminPatchAddress(id, addressData) {
  const { data } = await api.patch(`/api/admin/addresses/${id}/`, addressData);
  return data;
}
export async function adminDeleteAddress(id) {
  await api.delete(`/api/admin/addresses/${id}/`);
  return { success: true };
}

// --- Admin File/Image Upload (for product images, etc.) ---
export async function adminUploadFile(url, formData, method = 'post') {
  try {
    const { data } = await api.request({
      url,
      method,
      data: formData,
      // Do NOT set Content-Type, let Axios handle it for FormData
    });
    return data;
  } catch (error) {
    throw new Error(`Failed to upload file: ${error.response?.statusText || error.message}`);
  }
}

// --- Generic Admin Request Helper (for advanced/bulk/custom actions) ---
export async function adminRequest(url, options = {}) {
  try {
    const { data } = await api.request({ url, ...options });
    return data;
  } catch (error) {
    throw new Error(`Admin request failed: ${error.response?.statusText || error.message}`);
  }
}

// --- Shipping Zones Management ---
export async function adminFetchShippingZones(params = {}) {
  const { data } = await api.get('/api/admin/shipping-zones/', { params });
  return data;
}
export async function adminCreateShippingZone(zoneData) {
  const { data } = await api.post('/api/admin/shipping-zones/', zoneData);
  return data;
}
export async function adminGetShippingZone(id) {
  const { data } = await api.get(`/api/admin/shipping-zones/${id}/`);
  return data;
}
export async function adminUpdateShippingZone(id, zoneData) {
  const { data } = await api.put(`/api/admin/shipping-zones/${id}/`, zoneData);
  return data;
}
export async function adminPatchShippingZone(id, zoneData) {
  const { data } = await api.patch(`/api/admin/shipping-zones/${id}/`, zoneData);
  return data;
}
export async function adminDeleteShippingZone(id) {
  await api.delete(`/api/admin/shipping-zones/${id}/`);
  return { success: true };
}

// --- Analytics ---
export async function fetchAnalytics(timeRange = 'all') {
  console.log('Fetching analytics with timeRange:', timeRange);
  try {
  // admin analytics endpoint lives under the admin API path
  const { data } = await api.get('/api/service/analytics/', { params: { period: timeRange } });
    // Log raw response for debugging
    console.log('Raw analytics response:', data);

    // Helper to pick first available key
    const pick = (...keys) => {
      for (const k of keys) {
        if (data[k] !== undefined) return data[k];
      }
      return undefined;
    };

    const summaryRaw = pick('summary', 'summary_data', 'summaryData') || {};
    const salesTrendRaw = pick('salesTrend', 'revenue_trend', 'revenueTrend', 'revenueData') || [];
    const topProductsRaw = pick('topProducts', 'top_products', 'top_products_data') || [];
    const recentOrdersRaw = pick('recentOrders', 'recent_orders', 'orders') || [];
    const categoryDistributionRaw = pick('categoryDistribution', 'category_distribution') || [];
    const paymentMetricsRaw = pick('paymentMetrics', 'payment_metrics') || {};

    // Normalize revenueData to array of { date, sales }
    const revenueData = Array.isArray(salesTrendRaw)
      ? salesTrendRaw.map(item => ({ date: item.date || item.dt || item.label, sales: item.sales ?? item.revenue ?? item.value ?? 0 }))
      : [];

    // Normalize topProducts to { name, sales }
    const topProducts = Array.isArray(topProductsRaw)
      ? topProductsRaw.map(p => ({ name: p.name || p.title || p.product_name, sales: p.sales ?? p.units ?? p.count ?? 0 }))
      : [];

    const normalized = {
      timeRange: data.timeRange || data.period || timeRange,
      summary: {
        totalRevenue: summaryRaw.total_revenue ?? summaryRaw.totalRevenue ?? data.revenue ?? data.totalRevenue ?? 0,
        totalOrders: summaryRaw.total_orders ?? summaryRaw.totalOrders ?? data.total_orders ?? data.totalOrders ?? 0,
        averageOrderValue: summaryRaw.average_order_value ?? summaryRaw.averageOrderValue ?? 0,
        conversionRate: summaryRaw.conversion_rate ?? summaryRaw.conversionRate ?? 0,
        totalCustomers: summaryRaw.total_users ?? summaryRaw.totalUsers ?? 0
      },
      revenueData,
      salesTrend: revenueData,
      topProducts,
      recentOrders: Array.isArray(recentOrdersRaw) ? recentOrdersRaw : [],
      categoryDistribution: Array.isArray(categoryDistributionRaw) ? categoryDistributionRaw : [],
      paymentMetrics: {
        totalPayments: paymentMetricsRaw.total_payments ?? paymentMetricsRaw.totalPayments ?? 0,
        verifiedPayments: paymentMetricsRaw.verified_payments ?? paymentMetricsRaw.verifiedPayments ?? 0,
        verificationRate: paymentMetricsRaw.verification_rate ?? paymentMetricsRaw.verificationRate ?? 0
      }
    };

    console.log('Normalized analytics data:', normalized);
    return normalized;
  } catch (error) {
    console.error('Analytics endpoint not available:', error);
    throw error;
  }
}
