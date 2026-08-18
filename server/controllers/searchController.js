import Location from '../models/Location.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/v1/search?q=&category=&limit=
export const search = asyncHandler(async (req, res) => {
  const { q = '', category, limit = 10 } = req.query;
  const query = { isDeleted: false, status: 'active' };

  if (q.trim()) {
    // Try MongoDB text index first for ranked results
    // Fall back to regex for partial matches
    query.$or = [
      { name: { $regex: q.trim(), $options: 'i' } },
      { description: { $regex: q.trim(), $options: 'i' } },
      { tags: { $elemMatch: { $regex: q.trim(), $options: 'i' } } },
    ];
  }

  if (category) {
    const { default: Category } = await import('../models/Category.js');
    const cat = await Category.findOne({ slug: category });
    if (cat) query.category = cat._id;
  }

  const locations = await Location.find(query)
    .populate('category', 'name slug emoji color')
    .limit(parseInt(limit))
    .lean();

  // Sort: exact name matches first, then partial
  const sorted = locations.sort((a, b) => {
    const qLower = q.toLowerCase();
    const aExact = a.name.toLowerCase() === qLower;
    const bExact = b.name.toLowerCase() === qLower;
    const aStarts = a.name.toLowerCase().startsWith(qLower);
    const bStarts = b.name.toLowerCase().startsWith(qLower);
    if (aExact && !bExact) return -1;
    if (!aExact && bExact) return 1;
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;
    return a.name.localeCompare(b.name);
  });

  return res.json(
    new ApiResponse(200, {
      results: sorted,
      count: sorted.length,
      query: q,
    })
  );
});
