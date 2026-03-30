import axios from 'axios';
import { store } from '../app/store';

const axiosInstance = axios.create({
  baseURL: 'https://localhost:7223/api',
});

axiosInstance.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default axiosInstance;