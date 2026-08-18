import Report from '../models/Report.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// POST /api/v1/reports
export const createReport = asyncHandler(async (req, res) => {
  const { type, description, locationId, coords, contactEmail } = req.body;
  if (!type || !description) throw new ApiError(400, 'Type and description are required.');

  const report = await Report.create({
    type,
    description,
    location: locationId || null,
    coords: coords || undefined,
    createdBy: req.user?._id || null,
    contactEmail: contactEmail || '',
  });

  return res.status(201).json(new ApiResponse(201, { report }, 'Report submitted. Thank you for helping improve Medi Maps.'));
});

// GET /api/v1/admin/reports
export const getReports = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Report.countDocuments(query);
  const reports = await Report.find(query)
    .populate('location', 'name')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  return res.json(new ApiResponse(200, { reports, total }));
});

// PATCH /api/v1/admin/reports/:id
export const updateReport = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  const update = {};
  if (status) {
    update.status = status;
    if (status === 'resolved' || status === 'rejected') {
      update.resolvedAt = new Date();
      update.resolvedBy = req.user._id;
    }
  }
  if (adminNote !== undefined) update.adminNote = adminNote;

  const report = await Report.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!report) throw new ApiError(404, 'Report not found.');
  return res.json(new ApiResponse(200, { report }, 'Report updated.'));
});
