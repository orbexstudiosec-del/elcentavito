import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// Auth
export const authApi = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Wallet
export const walletApi = {
  get: () => api.get('/wallet'),
  deposit: (form: FormData) =>
    api.post('/wallet/deposit', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  withdraw: (data: { amount: number; bankAccount: string }) =>
    api.post('/wallet/withdraw', data),
};

// Rooms
export const roomsApi = {
  list: () => api.get('/rooms'),
  create: (data: { name: string; minBet: number; maxPlayers: number }) =>
    api.post('/rooms', data),
  get: (id: number) => api.get(`/rooms/${id}`),
};

// Admin
export const adminApi = {
  users: () => api.get('/admin/users'),
  transactions: () => api.get('/admin/transactions'),
  approveDeposit: (id: number) => api.post(`/admin/transactions/${id}/approve-deposit`),
  rejectTransaction: (id: number, notes?: string) =>
    api.post(`/admin/transactions/${id}/reject`, { notes }),
  completeWithdrawal: (id: number) =>
    api.post(`/admin/transactions/${id}/complete-withdrawal`),
  setUserActive: (id: number, isActive: boolean) =>
    api.patch(`/admin/users/${id}/active`, { isActive }),
  adjustCoins: (id: number, delta: number) =>
    api.post(`/admin/users/${id}/coins`, { delta }),
};
