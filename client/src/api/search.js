import apiClient from './client.js';

export const searchLocations = async (q = '', category = '', limit = 10) => {
  const params = { limit };
  if (q) params.q = q;
  if (category) params.category = category;
  const { data } = await apiClient.get('/search', { params });
  return data;
};
