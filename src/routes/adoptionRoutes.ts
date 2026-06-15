// ============================================================================
//  adoptionRoutes.js  —  Mappa gli URL agli handler del controller
// ============================================================================

import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import type AdoptionController from '../controllers/AdoptionController.js';

export default function createAdoptionRouter(adoptionController: AdoptionController) {
  const router = Router();

  router.get('/', asyncHandler(adoptionController.getAll));
  router.get('/:id', asyncHandler(adoptionController.getById));
  router.post('/', asyncHandler(adoptionController.create));

  return router;
}
