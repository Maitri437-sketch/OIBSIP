import axios from 'axios';

export const AUTH_TOKEN_KEY = 'crust_craft_jwt_token';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token to outgoing requests when signed in
api.interceptors.request.use((config) => {
  try {
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return config;
});

// --- Health & Catalog ---
export const fetchHealth = async () => (await api.get('/health')).data;
export const fetchPizzas = async (params = {}) => (await api.get('/pizzas', { params })).data;
export const fetchPizzaById = async (identifier) => (await api.get(`/pizzas/${identifier}`)).data;

// --- Authentication ---
export const registerUser = async (payload) => (await api.post('/auth/register', payload)).data;
export const loginUser = async (payload) => (await api.post('/auth/login', payload)).data;
export const logoutUser = async () => (await api.post('/auth/logout')).data;
export const fetchCurrentUser = async () => (await api.get('/auth/me')).data;
export const updateUserProfile = async (payload) => (await api.put('/auth/profile', payload)).data;
export const verifyEmailToken = async (token) => (await api.post('/auth/verify-email', { token })).data;
export const resendVerificationEmail = async () => (await api.post('/auth/resend-verification')).data;
export const requestPasswordReset = async (email) => (await api.post('/auth/forgot-password', { email })).data;
export const confirmPasswordReset = async (payload) => (await api.post('/auth/reset-password', payload)).data;

// --- Custom Pizza Builder ---
export const fetchCustomizationOptions = async () => (await api.get('/custom-pizzas/options')).data;
export const fetchMyCustomPizzas = async () => (await api.get('/custom-pizzas/mine')).data;
export const saveCustomPizza = async (payload) => (await api.post('/custom-pizzas', payload)).data;
export const deleteCustomPizza = async (id) => (await api.delete(`/custom-pizzas/${id}`)).data;

// --- Cart API (Authenticated MongoDB Sync) ---
export const fetchServerCart = async () => (await api.get('/cart')).data;
export const mergeServerCart = async (items) => (await api.post('/cart/merge', { items })).data;
export const addServerCartItem = async (payload) => (await api.post('/cart/items', payload)).data;
export const updateServerCartQuantity = async (itemKey, quantity) =>
  (await api.patch(`/cart/items/${encodeURIComponent(itemKey)}`, { quantity })).data;
export const updateServerCartCustomItem = async (itemKey, payload) =>
  (await api.put(`/cart/items/${encodeURIComponent(itemKey)}/custom`, payload)).data;
export const removeServerCartItem = async (itemKey) =>
  (await api.delete(`/cart/items/${encodeURIComponent(itemKey)}`)).data;
export const clearServerCart = async () => (await api.delete('/cart')).data;

// --- Day 3: Razorpay Payments & Orders ---
export const fetchPaymentConfig = async () => (await api.get('/payments/config')).data;
export const createPaymentOrder = async (deliveryAddress) =>
  (await api.post('/payments/create-order', { deliveryAddress })).data;
export const verifyRazorpayPayment = async (payload) =>
  (await api.post('/payments/verify', payload)).data;
export const markRazorpayPaymentFailed = async (payload) =>
  (await api.post('/payments/mark-failed', payload)).data;

export const fetchMyOrders = async () => (await api.get('/orders/my')).data;
export const fetchOrderById = async (orderId) => (await api.get(`/orders/${orderId}`)).data;
export const reorderPreviousOrder = async (orderId) =>
  (await api.post(`/orders/${orderId}/reorder`)).data;

// --- Day 4: Admin Portal & Inventory Management ---
export const adminLoginApi = async (payload) => (await api.post('/admin/auth/login', payload)).data;
export const fetchAdminDashboard = async () => (await api.get('/admin/dashboard')).data;
export const fetchAdminOrders = async (params = {}) => (await api.get('/admin/orders', { params })).data;
export const updateAdminOrderStatus = async (orderId, payload) =>
  (await api.patch(`/admin/orders/${orderId}/status`, payload)).data;

export const fetchAdminInventory = async (params = {}) =>
  (await api.get('/admin/inventory', { params })).data;
export const createAdminInventoryItem = async (payload) =>
  (await api.post('/admin/inventory', payload)).data;
export const updateAdminInventoryItem = async (id, payload) =>
  (await api.put(`/admin/inventory/${id}`, payload)).data;
export const adjustAdminInventoryStock = async (id, payload) =>
  (await api.patch(`/admin/inventory/${id}/stock`, payload)).data;
export const deleteAdminInventoryItem = async (id) =>
  (await api.delete(`/admin/inventory/${id}`)).data;

export const fetchAlertSettings = async () => (await api.get('/admin/alerts/settings')).data;
export const updateAlertSettings = async (payload) =>
  (await api.put('/admin/alerts/settings', payload)).data;
export const triggerLowStockCheckNow = async (force = false) =>
  (await api.post('/admin/alerts/check-now', { force })).data;
export const markAdminNotificationsRead = async () =>
  (await api.patch('/admin/notifications/read-all')).data;

export default api;
