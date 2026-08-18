import apiClient from './client.js';

/**
 * Calculate a route between origin and destination.
 * @param {{ x: number, y: number }} origin
 * @param {{ locationId?: string, x?: number, y?: number }} destination
 * @param {{ avoidStairs?: boolean }} options
 */
export const calculateRoute = async (origin, destination, options = {}) => {
  const payload = { origin, destination, ...options };
  const { data } = await apiClient.post('/navigation/route', payload);
  return data;
};

export const getAdminEdges = async () => {
  const { data } = await apiClient.get('/navigation/edges');
  return data;
};

export const toggleEdge = async (edgeId, enabled) => {
  const { data } = await apiClient.patch(`/navigation/edges/${edgeId}`, {
    enabled,
  });
  return data;
};
