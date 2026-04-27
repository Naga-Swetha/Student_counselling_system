import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ── Counsellors ───────────────────────────────────────────────
export const counsellorAPI = {
  getAll: (params) => api.get('/counsellors', { params }),
  getById: (id) => api.get(`/counsellors/${id}`),
  getProfile: () => api.get('/counsellors/profile/me'),
  updateProfile: (data) => api.put('/counsellors/profile', data),
  getRecommendations: (concern) => api.get('/counsellors/recommendations', { params: { concern } }),
};

// ── Appointments ──────────────────────────────────────────────
export const appointmentAPI = {
  book: (data) => api.post('/appointments', data),
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  updateStatus: (id, data) => api.patch(`/appointments/${id}/status`, data),
  getBookedSlots: (counsellor_id, date) => api.get('/appointments/booked-slots', { params: { counsellor_id, date } }),
};

// ── Chat ──────────────────────────────────────────────────────
export const chatAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getUserForChat: (userId) => api.get(`/messages/user/${userId}`),
  getMessages: (userId) => api.get(`/messages/${userId}`),
  sendMessage: (data) => api.post('/messages', data),
};

// ── Reviews ───────────────────────────────────────────────────
export const reviewAPI = {
  create: (data) => api.post('/reviews', data),
  getByCounsellor: (id, params) => api.get(`/reviews/counsellor/${id}`, { params }),
};

// ── Admin ─────────────────────────────────────────────────────
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/status`),
  approveCounsellor: (id) => api.patch(`/admin/counsellors/${id}/approve`),
  getPendingCounsellors: () => api.get('/admin/counsellors/pending'),
  getAnalytics: () => api.get('/admin/analytics'),
  getAppointments: (params) => api.get('/admin/appointments', { params }),
};

export default api;
