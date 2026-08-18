import { NavigationService } from '../services/navigation/NavigationService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// POST /api/v1/navigation/route
export const calculateRoute = asyncHandler(async (req, res) => {
  const { origin, destination, mode = 'walking', accessibility = false } = req.body;

  if (!origin || !destination) {
    throw new ApiError(400, 'Both origin and destination are required.');
  }

  const result = await NavigationService.calculateRoute(origin, destination, {
    mode,
    accessibility,
  });

  return res.json(new ApiResponse(200, result, result.sameLocation
    ? "You're already at your destination."
    : 'Route calculated successfully.'
  ));
});
