import { Router } from 'express';
import {
  getLocations,
  getLocationById,
  getNearbyLocations,
  createLocation,
  updateLocation,
  deleteLocation,
  restoreLocation,
  addLocationPhoto,
  deleteLocationPhoto,
} from '../controllers/locationController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { upload } from '../middleware/upload.js';

const router = Router();

// Public routes
router.get('/', getLocations);
router.get('/:id', getLocationById);
router.get('/:id/nearby', getNearbyLocations);

// Admin routes
router.post('/', authenticate, authorize('admin'), createLocation);
router.patch('/:id', authenticate, authorize('admin'), updateLocation);
router.delete('/:id', authenticate, authorize('admin'), deleteLocation);
router.patch('/:id/restore', authenticate, authorize('admin'), restoreLocation);
router.post('/:id/photos', authenticate, authorize('admin'), upload.single('photo'), addLocationPhoto);
router.delete('/:locationId/photos/:photoId', authenticate, authorize('admin'), deleteLocationPhoto);

export default router;
