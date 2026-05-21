import axios from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? '/api',
  timeout: 15_000,
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ??
      error.message ??
      '请求失败';
    return Promise.reject(new Error(Array.isArray(message) ? message.join(', ') : String(message)));
  },
);
