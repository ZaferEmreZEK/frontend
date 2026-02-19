import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('cbam_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 globally
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem('cbam_token');
            localStorage.removeItem('cbam_user');
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

// ─── Auth ───────────────────────────────────────────────────────────────────

export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/token', data),
    me: () => api.get('/auth/me'),
};

// ─── CBAM ────────────────────────────────────────────────────────────────────

export const cbamAPI = {
    createMaterial: (data) => api.post('/cbam/materials', data),
    calculate: (data) => api.post('/cbam/calculate', data),
    getProcess: (id) => api.get(`/cbam/processes/${id}`),
};

export default api;
