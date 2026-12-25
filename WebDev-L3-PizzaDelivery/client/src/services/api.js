import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchHealth = async () => {
  const { data } = await api.get('/health');
  return data;
};

export const fetchPizzas = async (params = {}) => {
  const { data } = await api.get('/pizzas', { params });
  return data;
};

export const fetchPizzaById = async (identifier) => {
  const { data } = await api.get(`/pizzas/${identifier}`);
  return data;
};

export default api;
