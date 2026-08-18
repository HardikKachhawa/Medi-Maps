import Location from '../models/Location.js';
import Category from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { isCloudinaryConfigured, uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinaryService.js';

// GET /api/v1/locations
export const getLocations = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    status = 'active',
    page = 1,
    limit = 50,
  } = req.query;

  const query = { isDeleted: false };

  if (status) query.status = status;

  if (category && category !== 'all') {
    const slugLower = category.toLowerCase();
    const slugs = [slugLower];
    if (slugLower === 'food' || slugLower === 'canteen') slugs.push('food', 'canteen');
    if (slugLower === 'admin' || slugLower === 'administration') slugs.push('admin', 'administration');
    if (slugLower === 'hostel' || slugLower === 'hostels') slugs.push('hostel', 'hostels');

    const catDocs = await Category.find({
      $or: [
        { slug: { $in: slugs } },
        { name: { $regex: new RegExp(`^${category}$`, 'i') } },
      ],
    });
    if (catDocs.length > 0) {
      query.category = { $in: catDocs.map((c) => c._id) };
    }
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Location.countDocuments(query);
  const locations = await Location.find(query)
    .populate('category', 'name slug emoji color')
    .sort({ name: 1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  return res.json(
    new ApiResponse(200, {
      locations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    })
  );
});

// GET /api/v1/locations/:id
export const getLocationById = asyncHandler(async (req, res) => {
  const location = await Location.findOne({
    _id: req.params.id,
    isDeleted: false,
  }).populate('category', 'name slug emoji color');

  if (!location) throw new ApiError(404, 'Location not found.');
  return res.json(new ApiResponse(200, { location }));
});

// GET /api/v1/locations/:id/nearby
export const getNearbyLocations = asyncHandler(async (req, res) => {
  const location = await Location.findById(req.params.id);
  if (!location) throw new ApiError(404, 'Location not found.');

  const { radius = 150, limit = 8 } = req.query;
  const r = parseFloat(radius);

  const allLocations = await Location.find({
    _id: { $ne: location._id },
    isDeleted: false,
    status: 'active',
  })
    .populate('category', 'name slug emoji color')
    .lean();

  // Calculate distance from the reference location
  const nearby = allLocations
    .map((loc) => ({
      ...loc,
      distance: Math.hypot(loc.coords.x - location.coords.x, loc.coords.y - location.coords.y),
    }))
    .filter((loc) => loc.distance <= r)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, parseInt(limit));

  return res.json(new ApiResponse(200, { nearby }));
});

// POST /api/v1/admin/locations
export const createLocation = asyncHandler(async (req, res) => {
  const { name, categoryId, description, coords, status, emoji, tags } = req.body;
  if (!name || !categoryId || !coords) {
    throw new ApiError(400, 'Name, category, and coordinates are required.');
  }

  const location = await Location.create({
    name, category: categoryId, description, coords, status, emoji, tags,
  });

  return res.status(201).json(new ApiResponse(201, { location }, 'Location created.'));
});

// PATCH /api/v1/admin/locations/:id
export const updateLocation = asyncHandler(async (req, res) => {
  const location = await Location.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: req.body },
    { new: true, runValidators: true }
  ).populate('category', 'name slug emoji color');

  if (!location) throw new ApiError(404, 'Location not found.');
  return res.json(new ApiResponse(200, { location }, 'Location updated.'));
});

// DELETE /api/v1/admin/locations/:id (soft delete)
export const deleteLocation = asyncHandler(async (req, res) => {
  const location = await Location.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );

  if (!location) throw new ApiError(404, 'Location not found.');
  return res.json(new ApiResponse(200, {}, 'Location deleted (soft).'));
});

// PATCH /api/v1/admin/locations/:id/restore
export const restoreLocation = asyncHandler(async (req, res) => {
  const location = await Location.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true }
  );

  if (!location) throw new ApiError(404, 'Deleted location not found.');
  return res.json(new ApiResponse(200, { location }, 'Location restored.'));
});

// POST /api/v1/admin/locations/:id/photos
export const addLocationPhoto = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file uploaded.');

  const location = await Location.findById(req.params.id);
  if (!location) throw new ApiError(404, 'Location not found.');

  let photoUrl = `/uploads/${req.file.filename}`;
  let publicId = null;

  // If Cloudinary is configured, upload to Cloudinary CDN
  if (isCloudinaryConfigured()) {
    try {
      const cloudResult = await uploadToCloudinary(req.file.path, `${location.slug || location.name}-${Date.now()}`);
      photoUrl = cloudResult.secureUrl;
      publicId = cloudResult.publicId;
    } catch (cloudErr) {
      console.warn('Cloudinary upload failed, falling back to local storage:', cloudErr.message);
    }
  }

  const photo = {
    url: photoUrl,
    caption: req.body.caption || location.name,
    isPrimary: location.photos.length === 0,
    filename: req.file.filename,
    publicId: publicId,
  };

  location.photos.push(photo);
  await location.save();

  return res.json(new ApiResponse(200, { location }, 'Photo added.'));
});

// DELETE /api/v1/admin/locations/:locationId/photos/:photoId
export const deleteLocationPhoto = asyncHandler(async (req, res) => {
  const location = await Location.findById(req.params.locationId);
  if (!location) throw new ApiError(404, 'Location not found.');

  const photoToDelete = location.photos.find(
    (p) => p._id.toString() === req.params.photoId
  );

  if (photoToDelete?.publicId && isCloudinaryConfigured()) {
    await deleteFromCloudinary(photoToDelete.publicId);
  }

  location.photos = location.photos.filter(
    (p) => p._id.toString() !== req.params.photoId
  );
  await location.save();

  return res.json(new ApiResponse(200, { location }, 'Photo deleted.'));
});

