import axios from 'axios';
import { clearSession, getStoredToken } from '../utils/auth';

const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Don't set Content-Type if it's FormData - let axios/browser handle it
  if (!(config.data instanceof FormData) && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Category Services
export const categoryAPI = {
  create: (data) => api.post('/categories', data),
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Product Services
export const productAPI = {
  create: (data) => {
    // If data is FormData, send directly without headers manipulation
    if (data instanceof FormData) {
      return api.post('/products', data);
    }
    return api.post('/products', data);
  },
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getByBarcode: (barcode) => api.get(`/products/barcode/${barcode}`),
  update: (id, data) => {
    // If data is FormData, send directly without headers manipulation
    if (data instanceof FormData) {
      return api.put(`/products/${id}`, data);
    }
    return api.put(`/products/${id}`, data);
  },
  delete: (id) => api.delete(`/products/${id}`),
};

// Supplier Services
export const supplierAPI = {
  create: (data) => api.post('/suppliers', data),
  getAll: () => api.get('/suppliers'),
  getById: (id) => api.get(`/suppliers/${id}`),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`),
};

// Purchase Services
export const purchaseAPI = {
  create: (data) => api.post('/purchases', data),
  getAll: () => api.get('/purchases'),
  getById: (id) => api.get(`/purchases/${id}`),
};

// Sale Services
export const saleAPI = {
  create: (data) => api.post('/sales', data),
  getAll: (params) => api.get('/sales', { params }),
  getById: (id) => api.get(`/sales/${id}`),
};

// Report Services
export const reportAPI = {
  getDailySales: () => api.get('/reports/daily-sales'),
  getMonthlySales: (params) => api.get('/reports/monthly-sales', { params }),
  getProfitSummary: (params) => api.get('/reports/profit-summary', { params }),
  getInventory: () => api.get('/reports/inventory'),
};

// Customer Services
export const customerAPI = {
  create: (data) => api.post('/customers', data),
  getAll: (params) => api.get('/customers', { params }),
  getById: (id) => api.get(`/customers/${id}`),
  getByPhone: (phone) => api.get(`/customers/search/${phone}`),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
  addLoyaltyPoints: (id, data) => api.post(`/customers/${id}/add-points`, data),
  redeemLoyaltyPoints: (id, data) => api.post(`/customers/${id}/redeem-points`, data),
};

// Discount Services
export const discountAPI = {
  create: (data) => api.post('/discounts', data),
  getAll: (params) => api.get('/discounts', { params }),
  getById: (id) => api.get(`/discounts/${id}`),
  update: (id, data) => api.put(`/discounts/${id}`, data),
  delete: (id) => api.delete(`/discounts/${id}`),
  validateCoupon: (data) => api.post('/discounts/validate', data),
};

// Coupon Services
export const couponAPI = {
  create: (data) => api.post('/discounts/coupons', data),
  getAll: (params) => api.get('/discounts/coupons', { params }),
  getByCode: (code) => api.get(`/discounts/coupons/${code}`),
  useCoupon: (id, data) => api.post(`/discounts/coupons/${id}/use`, data),
};

// Receipt Services
export const receiptAPI = {
  create: (data) => api.post('/receipts', data),
  getAll: (params) => api.get('/receipts', { params }),
  getById: (id) => api.get(`/receipts/${id}`),
  print: (id) => api.post(`/receipts/${id}/print`),
  reprint: (id) => api.post(`/receipts/${id}/reprint`),
  getStats: (params) => api.get('/receipts/stats/monthly', { params }),
};

// Stock Alert Services
export const alertAPI = {
  getAll: (params) => api.get('/inventory/alerts', { params }),
  create: (data) => api.post('/inventory/alerts', data),
  update: (id, data) => api.put(`/inventory/alerts/${id}`, data),
  delete: (id) => api.delete(`/inventory/alerts/${id}`),
  getLowStock: () => api.get('/inventory/alerts/low-stock'),
  checkStatus: (productId) => api.post(`/inventory/alerts/check/${productId}`),
};

// Stock Adjustment Services
export const adjustmentAPI = {
  getAll: (params) => api.get('/inventory/adjustments', { params }),
  create: (data) => api.post('/inventory/adjustments', data),
  getById: (id) => api.get(`/inventory/adjustments/${id}`),
  update: (id, data) => api.put(`/inventory/adjustments/${id}`, data),
  delete: (id) => api.delete(`/inventory/adjustments/${id}`),
  getHistory: (productId) => api.get(`/inventory/adjustments/product/${productId}`),
  getStats: (period) => api.get(`/inventory/adjustments/stats/${period}`),
};

// Stock Transfer Services
export const transferAPI = {
  getAll: (params) => api.get('/inventory/transfers', { params }),
  create: (data) => api.post('/inventory/transfers', data),
  getById: (id) => api.get(`/inventory/transfers/${id}`),
  update: (id, data) => api.put(`/inventory/transfers/${id}`, data),
  delete: (id) => api.delete(`/inventory/transfers/${id}`),
  updateStatus: (id, data) => api.put(`/inventory/transfers/${id}/status`, data),
  cancel: (id) => api.post(`/inventory/transfers/${id}/cancel`),
  getPending: () => api.get('/inventory/transfers/pending'),
};

export default api;
