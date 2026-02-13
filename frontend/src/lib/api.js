const API_URL = process.env.REACT_APP_BACKEND_URL;

// Generic fetch wrapper with error handling
const fetchApi = async (endpoint, options = {}) => {
  const url = `${API_URL}/api${endpoint}`;
  
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  const response = await fetch(url, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Une erreur est survenue' }));
    throw new Error(error.detail || 'Une erreur est survenue');
  }

  return response.json();
};

// Products API
export const productsApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/products${query ? `?${query}` : ''}`);
  },
  getOne: (id) => fetchApi(`/products/${id}`),
  create: (data) => fetchApi('/products', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchApi(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`/products/${id}`, { method: 'DELETE' })
};

// Categories API
export const categoriesApi = {
  getAll: () => fetchApi('/categories'),
  create: (data) => fetchApi('/categories', { method: 'POST', body: JSON.stringify(data) })
};

// Sizes API
export const sizesApi = {
  getAll: () => fetchApi('/sizes'),
  create: (data) => fetchApi('/sizes', { method: 'POST', body: JSON.stringify(data) })
};

// Orders API
export const ordersApi = {
  getAll: () => fetchApi('/orders'),
  create: (data) => fetchApi('/orders', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id, status) => fetchApi(`/orders/${id}/status?status=${status}`, { method: 'PUT' })
};

// Payments API (MOCKED)
export const paymentsApi = {
  process: (orderId, method) => 
    fetchApi(`/payments/process?order_id=${orderId}&method=${method}`, { method: 'POST' })
};

// Retouche API
export const retoucheApi = {
  getAll: () => fetchApi('/retouche'),
  create: (data) => fetchApi('/retouche', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id, status, devis = null) => {
    const params = new URLSearchParams({ status });
    if (devis !== null) params.append('devis', devis);
    return fetchApi(`/retouche/${id}/status?${params}`, { method: 'PUT' });
  }
};

// Contact API
export const contactApi = {
  getAll: () => fetchApi('/contact'),
  create: (data) => fetchApi('/contact', { method: 'POST', body: JSON.stringify(data) }),
  markRead: (id) => fetchApi(`/contact/${id}/read`, { method: 'PUT' })
};

// Upload API
export const uploadApi = {
  upload: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_URL}/api/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    
    return response.json();
  }
};

// Admin API
export const adminApi = {
  getStats: () => fetchApi('/admin/stats'),
  getBanners: () => fetchApi('/banners'),
  createBanner: (data) => fetchApi('/banners', { method: 'POST', body: JSON.stringify(data) }),
  getPromotions: () => fetchApi('/promotions'),
  createPromotion: (data) => fetchApi('/promotions', { method: 'POST', body: JSON.stringify(data) })
};

// Loyalty API
export const loyaltyApi = {
  getMyLoyalty: () => fetchApi('/loyalty/me'),
  getTiers: () => fetchApi('/loyalty/tiers'),
  earnPoints: (orderId) => fetchApi(`/loyalty/earn?order_id=${orderId}`, { method: 'POST' }),
  redeemPoints: (points) => fetchApi(`/loyalty/redeem?points_to_redeem=${points}`, { method: 'POST' })
};

// Seed API
export const seedApi = {
  seed: () => fetchApi('/seed', { method: 'POST' })
};

export default {
  products: productsApi,
  categories: categoriesApi,
  sizes: sizesApi,
  orders: ordersApi,
  payments: paymentsApi,
  retouche: retoucheApi,
  contact: contactApi,
  upload: uploadApi,
  admin: adminApi,
  seed: seedApi
};
