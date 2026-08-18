import { Router } from 'express';
import { calculateRoute } from '../controllers/navigationController.js';

const router = Router();
router.post('/route', calculateRoute);

export default router;
