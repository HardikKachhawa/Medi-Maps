import RouteNode from '../models/RouteNode.js';
import RouteEdge from '../models/RouteEdge.js';
import Category from '../models/Category.js';
import Location from '../models/Location.js';
import Report from '../models/Report.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/v1/admin/stats
export const getStats = asyncHandler(async (req, res) => {
  const [locationCount, nodeCount, edgeCount, reportCount, userCount] = await Promise.all([
    Location.countDocuments({ isDeleted: false }),
    RouteNode.countDocuments({ status: 'active' }),
    RouteEdge.countDocuments({ status: 'active' }),
    Report.countDocuments({ status: 'submitted' }),
    User.countDocuments(),
  ]);

  return res.json(new ApiResponse(200, {
    locations: locationCount,
    routeNodes: nodeCount,
    routeEdges: edgeCount,
    pendingReports: reportCount,
    users: userCount,
  }));
});

// GET /api/v1/admin/route-graph
export const getRouteGraph = asyncHandler(async (req, res) => {
  const nodes = await RouteNode.find({}).lean();
  const edges = await RouteEdge.find({}).lean();
  return res.json(new ApiResponse(200, { nodes, edges }));
});

// PATCH /api/v1/admin/route-edges/:id
export const updateRouteEdge = asyncHandler(async (req, res) => {
  const edge = await RouteEdge.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true }
  );
  if (!edge) throw new ApiError(404, 'Route edge not found.');
  return res.json(new ApiResponse(200, { edge }, 'Route edge updated.'));
});

// PATCH /api/v1/admin/route-nodes/:id
export const updateRouteNode = asyncHandler(async (req, res) => {
  const node = await RouteNode.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true }
  );
  if (!node) throw new ApiError(404, 'Route node not found.');
  return res.json(new ApiResponse(200, { node }, 'Route node updated.'));
});

// GET /api/v1/admin/categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ sortOrder: 1 });
  return res.json(new ApiResponse(200, { categories }));
});

// GET /api/v1/admin/users
export const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await User.countDocuments();
  const users = await User.find({})
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));
  return res.json(new ApiResponse(200, { users, total }));
});

// GET /api/v1/admin/locations (includes deleted)
export const getAllLocations = asyncHandler(async (req, res) => {
  const { includeDeleted = 'false', page = 1, limit = 50 } = req.query;
  const query = includeDeleted === 'true' ? {} : { isDeleted: false };
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Location.countDocuments(query);
  const locations = await Location.find(query)
    .populate('category', 'name slug emoji color')
    .sort({ name: 1 })
    .skip(skip)
    .limit(parseInt(limit));
  return res.json(new ApiResponse(200, { locations, total }));
});
