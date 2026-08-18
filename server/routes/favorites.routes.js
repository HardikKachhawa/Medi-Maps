import { Router } from 'express';
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  checkFavorite,
} from '../controllers/favoritesController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate); // All favorites routes require auth

router.get('/', getFavorites);
router.post('/', addFavorite);
router.get('/check/:locationId', checkFavorite);
router.delete('/:locationId', removeFavorite);

export default router;
