// ============================================================================
//  keeperRoutes.js  —  Mappa gli URL agli handler del controller
// ============================================================================

import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import authMiddleware from '../middleware/authMiddleware.js';
import type KeeperController from '../controllers/KeeperController.js';

export default function createKeeperRouter(keeperController: KeeperController) {
  const router = Router();

  router.use(authMiddleware); // tutte le rotte di questo router richiedono autenticazione

  router.get('/', asyncHandler(keeperController.getAll));
  router.get('/:id', asyncHandler(keeperController.getById));
  router.get('/name/:name', asyncHandler(keeperController.getByName));
  router.get('/shift/:shift', asyncHandler(keeperController.getByShift));
  router.post('/', asyncHandler(keeperController.create));
  router.put('/:id', asyncHandler(keeperController.update));
  router.delete('/:id', asyncHandler(keeperController.delete));

  return router;
}
