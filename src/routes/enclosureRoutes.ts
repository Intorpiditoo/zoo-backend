// ============================================================================
//  enclosureRoutes.js  —  Rotte CRUD per i recinti
// ============================================================================

import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import authMiddleware from '../middleware/authMiddleware.js';

import type EnclosureController from '../controllers/EnclosureController.js';

export default function createEnclosureRouter(enclosureController: EnclosureController) {
  const router = Router();

  router.use(authMiddleware); // tutte le rotte di questo router richiedono autenticazione

  router.get('/', asyncHandler(enclosureController.getAll));
  router.get('/:id', asyncHandler(enclosureController.getById));
  router.get('/name/:name', asyncHandler(enclosureController.getByName));
  router.post('/', asyncHandler(enclosureController.create));
  router.put('/:id', asyncHandler(enclosureController.update));
  router.delete('/:id', asyncHandler(enclosureController.delete));

  return router;
}
