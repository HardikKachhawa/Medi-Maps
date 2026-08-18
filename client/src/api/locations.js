import apiClient from './client.js';

export const getLocations = async (params = {}) => {
  const { data } = await apiClient.get('/locations', { params });
  return data;
};

export const getLocationById = async (id) => {
  const { data } = await apiClient.get(`/locations/${id}`);
  return data;
};

export const getNearbyLocations = async (id, radius = 150) => {
  const { data } = await apiClient.get(`/locations/${id}/nearby`, {
    params: { radius },
  });
  return data;
};

export const createLocation = async (payload) => {
  const { data } = await apiClient.post('/locations', payload);
  return data;
};

export const updateLocation = async (id, payload) => {
  const { data } = await apiClient.put(`/locations/${id}`, payload);
  return data;
};

export const deleteLocation = async (id) => {
  const { data } = await apiClient.delete(`/locations/${id}`);
  return data;
};

export const restoreLocation = async (id) => {
  const { data } = await apiClient.patch(`/locations/${id}/restore`);
  return data;
};
