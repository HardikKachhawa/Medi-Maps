import { Router } from 'express';
import { createReport, getReports, updateReport } from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

// Public (anonymous submissions allowed)
router.post('/', optionalAuth, createReport);

// Admin
router.get('/admin', authenticate, authorize('admin'), getReports);
router.patch('/admin/:id', authenticate, authorize('admin'), updateReport);

export default router;
