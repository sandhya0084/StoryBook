import axios from 'axios';
import { mockApi } from './mock.js';

// Set VITE_USE_MOCK=true in frontend/.env to use mock data
// Or the app will auto-detect if backend is unavailable
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.DEV;

export const apiClient = axios.create({ baseURL: '/', timeout: 8000 });

let _getAccessToken = null;
let _refreshAccessToken = null;

export function setupInterceptors({ getAccessToken, refreshAccessToken }) {
  _getAccessToken = getAccessToken;
  _refreshAccessToken = refreshAccessToken;
}

apiClient.interceptors.request.use(config => {
  const token = _getAccessToken?.();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && err.response?.data?.code === 'TOKEN_EXPIRED' && !original._retry) {
      original._retry = true;
      try {
        const newToken = await _refreshAccessToken();
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      } catch {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);
