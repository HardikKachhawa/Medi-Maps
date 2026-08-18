import { Router } from 'express';
import {
  getStats,
  getRouteGraph,
  updateRouteEdge,
  updateRouteNode,
  getCategories,
  getUsers,
  getAllLocations,
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

// All admin routes require admin role
router.use(authenticate, authorize('admin'));

router.get('/stats', getStats);
router.get('/route-graph', getRouteGraph);
router.patch('/route-edges/:id', updateRouteEdge);
router.patch('/route-nodes/:id', updateRouteNode);
router.get('/categories', getCategories);
router.get('/users', getUsers);
router.get('/locations', getAllLocations);

export default router;
