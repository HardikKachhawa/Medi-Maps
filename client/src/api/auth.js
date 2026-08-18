import apiClient from './client.js';

export const login = async (email, password) => {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data;
};

export const register = async (name, email, password, role = 'student') => {
  const { data } = await apiClient.post('/auth/register', {
    name,
    email,
    password,
    role,
  });
  return data;
};

export const logout = async () => {
  const { data } = await apiClient.post('/auth/logout');
  return data;
};

export const getMe = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data;
};
