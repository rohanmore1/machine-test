import axios from 'axios'

// Use Vite env variable when available, otherwise default to localhost:4001
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4001';
const instance = axios.create({ baseURL: `${API_BASE}/api` });

instance.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if(token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export default instance;
