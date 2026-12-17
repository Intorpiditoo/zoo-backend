// ============================================================================
//  animalRoutes.js  —  Mappa gli URL agli handler del controller
// ============================================================================
//  Il "router" di Express associa metodo HTTP + percorso -> funzione.
//  Usiamo una FACTORY che riceve il controller gia' pronto (dependency
//  injection): chi monta il router decide quale controller usare.
// ============================================================================

import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import authMiddleware from '../middleware/authMiddleware.js';
import featureFlag from '../middleware/featureFlag.js';
import type AnimalController from '../controllers/AnimalController.js';

export default function createAnimalRouter(animalController: AnimalController) {
  const router = Router();

  router.use(authMiddleware); // tutte le rotte di questo router richiedono autenticazione
  router.use(featureFlag); // tutte le rotte di questo router sono disabilitate in produzione

  router.get('/', asyncHandler(animalController.getAll));
  // '/adults' va prima di '/:id': Express prova le rotte in ordine e
  // altrimenti tratterebbe "adults" come un id.
  router.get('/adults', asyncHandler(animalController.getAdults));
  router.get('/:id', asyncHandler(animalController.getById));
  router.get('/:id/razione', asyncHandler(animalController.getRazione));
  router.post('/', asyncHandler(animalController.create));
  router.put('/:id', asyncHandler(animalController.update));
  router.delete('/:id', asyncHandler(animalController.delete));

  return router;
}
