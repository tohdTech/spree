
/**
 * Create a new delivery address
 * @param {Object} addressData
 * @returns {Promise<Object>} Created address
 */
export async function createAddress(addressData) {
  try {
    const response = await api.post('/service/addresses/', addressData);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to create address: ${error.response?.statusText || error.message}`);
  }
}
// --- Payment Verification ---
/**
 * Verify payment status by reference.
 * @param {string} reference
 * @returns {Promise<{status: string, message: string}>}
 */
export async function verifyPayment(reference) {
  try {
    const response = await api.get(`/service/payment/verify/?reference=${encodeURIComponent(reference)}`);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to verify payment: ${error.response?.data?.message || error.response?.statusText || error.message}`);
  }
}
// --- Cancel Order ---
export async function cancelOrder(orderId) {
  try {
    const response = await api.patch(`/service/orders/${orderId}/`, {
      status: "CANCELLED",
    });
    return response.data;
  } catch (error) {
    throw new Error(`Failed to cancel order: ${error.response?.statusText || error.message}`);
  }
}


// --- AUTHENTICATION (DJOSER JWT, EMAIL-BASED) ---
import axios from 'axios';



const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Attach JWT access token to all requests if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);
// --- AUTH ERROR HANDLER (for Djoser error format) ---
export function handleAuthErrors(error) {
  if (error.response?.data?.email) {
    return error.response.data.email[0];
  }
  if (error.response?.data?.non_field_errors) {
    return error.response.data.non_field_errors[0];
  }
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }
  return error.message;
}

// --- Category & Product ---
export async function fetchCategories() {
  const cacheKey = 'categoriesCacheV1';
  try {
    // Try to read a short-lived cache (10 minutes)
    const raw = localStorage.getItem(cacheKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const age = Date.now() - (parsed.__ts || 0);
        if (age < 1000 * 60 * 10 && Array.isArray(parsed.data)) {
          return parsed.data;
        }
      } catch {
        // ignore parse errors and continue to fetch
      }
    }

    // New public endpoint per backend change
  const response = await api.get('/service/categories/');
    const data = response.data || [];
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ __ts: Date.now(), data }));
    } catch {
      // ignore localStorage quota errors
    }
    return data;
  } catch (error) {
    // If there's no response (network error / connection refused), rethrow so UI can present retry.
    if (!error.response) {
      console.error('fetchCategories network error:', error.message);
      throw error;
    }
    // For HTTP errors (404, etc) log and return empty list so callers can continue gracefully.
    console.error('fetchCategories failed, returning empty array:', error.response.status || error.message);
    return [];
  }
}

export async function fetchProducts() {
  const { data } = await api.get('/service/products/');
  return data;
}

export async function fetchProductById(id) {
  const { data } = await api.get(`/service/products/${id}/`);
  return data;
}

// --- Cart ---
export async function fetchCart() {
  const { data } = await api.get('/service/cart/');
  return data;
}

export async function addToCart(productId, quantity = 1) {
  try {
    const response = await api.post('/service/cart/add/', { product_id: productId, quantity });
    return response.data;
  } catch (error) {
    throw new Error(`Failed to add to cart: ${error.response?.statusText || error.message}`);
  }
}

export async function updateCartItem(itemId, quantity) {
  try {
    const response = await api.patch(`/service/cart/item/${itemId}/`, { quantity });
    return response.data;
  } catch (error) {
    throw new Error(`Failed to update cart item: ${error.response?.statusText || error.message}`);
  }
}

export async function removeCartItem(itemId) {
  try {
    const response = await api.delete(`/service/cart/item/${itemId}/remove/`);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to remove cart item: ${error.response?.statusText || error.message}`);
  }
}

export async function clearCart() {
  try {
    const response = await api.post('/service/cart/clear/');
    return response.data;
  } catch (error) {
    throw new Error(`Failed to clear cart: ${error.response?.statusText || error.message}`);
  }
}

// --- Delivery Addresses ---
export async function fetchDeliveryAddresses() {
  try {
    const response = await api.get('/service/delivery/');
    return response.data;
  } catch (error) {
    throw new Error(`Failed to fetch delivery addresses: ${error.response?.statusText || error.message}`);
  }
}

export async function createDeliveryAddress(addressData) {
  try {
    const response = await api.post('/service/delivery/', addressData);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to create delivery address: ${error.response?.statusText || error.message}`);
  }
}

// --- Checkout & Orders ---
export async function checkoutInit({ delivery_address_id, cart_id, items, email }) {
  const payload = { delivery_address_id };
  if (cart_id) payload.cart_id = cart_id;
  if (items) payload.items = items;
  if (email && email.trim()) payload.email = email.trim();
  const response = await api.post('/service/checkout/init/', payload);
  return response.data;
}

export async function fetchOrders() {
  const { data } = await api.get('/service/orders/');
  return data;
}

export async function fetchOrderById(id) {
  const { data } = await api.get(`/service/orders/${id}/`);
  return data;
}

// ...existing code...



/**
 * Create a new delivery address.
 * @param {Object} deliveryData - Data for the new delivery.
 * @returns {Promise<Object>} - The created delivery data.
 */
export async function createDelivery(deliveryData) {
  try {
    const response = await api.post('/service/deliveries/create/', deliveryData);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to create delivery: ${error.response?.statusText || error.message}`);
  }
};



// export async function fetchDeliveryDetails() {
//   try {
//     const response = await axiosInstance.get('/service/delivery-data/');
//     return response.data;  // This will contain the saved delivery information
//   } catch (error) {
//     throw new Error(`Failed to fetch delivery data: ${error.response?.statusText || error.message}`);
//   }
// }




/**
 * Fetch all deliveries.
 * @returns {Promise<Object[]>} List of deliveries.
 */
export async function fetchDeliveryDetails() {
  try {
    const response = await api.get('/service/delivery-data/');
    return response.data;
  } catch (error) {
    throw new Error(`Failed to fetch deliveries: ${error.response?.statusText || error.message}`);
  }
}

export async function createOrder(orderData) {
  try{
    const response = await api.post('/service/orders/', orderData);
    return response.data;
  } catch (error){
    throw new Error(`Failed to create order: ${error.response?.statusText || error.message}`);
  }

}


// ...existing code...