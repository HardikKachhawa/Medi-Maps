import Favorite from '../models/Favorite.js';
import Location from '../models/Location.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/v1/favorites
export const getFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .populate({
      path: 'location',
      match: { isDeleted: false },
      populate: { path: 'category', select: 'name slug emoji color' },
    })
    .sort({ createdAt: -1 });

  return res.json(new ApiResponse(200, { favorites }));
});

// POST /api/v1/favorites
export const addFavorite = asyncHandler(async (req, res) => {
  const { locationId, customName } = req.body;
  if (!locationId) throw new ApiError(400, 'locationId is required.');

  const location = await Location.findById(locationId);
  if (!location) throw new ApiError(404, 'Location not found.');

  const favorite = await Favorite.findOneAndUpdate(
    { user: req.user._id, location: locationId },
    { customName: customName || '' },
    { upsert: true, new: true }
  ).populate({
    path: 'location',
    populate: { path: 'category', select: 'name slug emoji color' },
  });

  return res.status(201).json(new ApiResponse(201, { favorite }, 'Added to favorites.'));
});

// DELETE /api/v1/favorites/:locationId
export const removeFavorite = asyncHandler(async (req, res) => {
  const result = await Favorite.findOneAndDelete({
    user: req.user._id,
    location: req.params.locationId,
  });

  if (!result) throw new ApiError(404, 'Favorite not found.');
  return res.json(new ApiResponse(200, {}, 'Removed from favorites.'));
});

// GET /api/v1/favorites/check/:locationId
export const checkFavorite = asyncHandler(async (req, res) => {
  const favorite = await Favorite.findOne({
    user: req.user._id,
    location: req.params.locationId,
  });
  return res.json(new ApiResponse(200, { isFavorite: !!favorite }));
});
