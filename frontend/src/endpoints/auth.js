import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If the error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }
        
        // Try to get a new token
        const response = await api.post('/auth/jwt/refresh/', {
          refresh: refreshToken
        });
        
        const { access } = response.data;
        localStorage.setItem('access_token', access);
        
        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // If refresh fails, clear tokens and reject
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

// Attach JWT access token to all requests if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Logout service
export const logout = async () => {
  try {
    const response = await api.post('/auth/logout/');
    // Clear tokens regardless of response
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    return response.data;
  } catch (error) {
    // Still clear tokens on error
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    console.error('Logout error:', error);
    throw error;
  }
};

// --- AUTHENTICATION (DJOSER JWT, EMAIL-BASED) ---
/**
 * Register a new user (email is the primary identifier)
 * @param {Object} param0
 * @returns {Promise<Object>} User object
 */
export async function registerUser({ email, password, first_name, last_name }) {
  const response = await api.post('/auth/users/', {
    email,
    password,
    first_name,
    last_name,
  });
  return response.data;
}

/**
 * Login user (returns { access, refresh })
 * @param {Object} param0
 * @returns {Promise<{access: string, refresh: string}>}
 */
export async function loginUser({ email, password }) {
  const response = await api.post('/auth/jwt/create/', {
    email,
    password
  });

  const { access, refresh } = response.data;
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);

  return response.data;
}

/**
 * Refresh JWT access token
 * @returns {Promise<{access: string}>}
 */
export async function refreshToken() {
  const refresh = localStorage.getItem('refresh_token');
  const response = await api.post('/auth/jwt/refresh/', { refresh });
  localStorage.setItem('access_token', response.data.access);
  return response.data;
}

/**
 * Get current user profile including admin status
 * @returns {Promise<Object>} User object with all fields including is_staff
 */
export async function getCurrentUser() {
  const response = await api.get('/auth/users/me/');
  return response.data;
}

/**
 * Check if current user is admin/staff
 * @returns {Promise<boolean>} True if user is admin/staff
 */
export async function checkAdminStatus() {
  try {
    const response = await api.get('/api/auth/admin-status/');
    return response.data.is_staff;
  } catch {
    return false;
  }
}

/**
 * Update user profile (email, first_name, last_name)
 * @param {Object} profileData
 * @returns {Promise<Object>} Updated user
 */
export async function updateUserProfile(profileData) {
  const response = await api.patch('/auth/users/me/', profileData);
  return response.data;
}

/**
 * Change password
 * @param {Object} param0
 * @returns {Promise<Object>} Success message
 */
export async function changePassword({ current_password, new_password }) {
  const response = await api.post('/auth/users/set_password/', {
    current_password,
    new_password,
  });
  return response.data;
}

/**
 * Password reset (request email)
 * @param {string} email
 * @returns {Promise<Object>} Success message
 */
export async function resetPassword(email) {
  const response = await api.post('/auth/users/reset_password/', { email });
  return response.data;
}

/**
 * Password reset confirm
 * @param {Object} param0
 * @returns {Promise<Object>} Success message
 */
export async function resetPasswordConfirm({ uid, token, new_password }) {
  const response = await api.post('/auth/users/reset_password_confirm/', {
    uid,
    token,
    new_password,
  });
  return response.data;
}

/**
 * Logout (invalidate refresh token)
 * @returns {Promise<Object>} Success message
 */
export async function logoutUser() {
  const refresh = localStorage.getItem('refresh_token');
  const response = await api.post('/auth/jwt/logout/', { refresh });
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  return response.data;
}

const API_BASE_URL = 'http://localhost:8000'; // No trailing slash

// Login User

