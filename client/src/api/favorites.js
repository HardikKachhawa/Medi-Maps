import apiClient from './client.js';

export const getFavorites = async () => {
  const { data } = await apiClient.get('/favorites');
  return data;
};

export const addFavorite = async (locationId) => {
  const { data } = await apiClient.post('/favorites', { locationId });
  return data;
};

export const removeFavorite = async (locationId) => {
  const { data } = await apiClient.delete(`/favorites/${locationId}`);
  return data;
};

export const checkFavorite = async (locationId) => {
  const { data } = await apiClient.get(`/favorites/check/${locationId}`);
  return data;
};
