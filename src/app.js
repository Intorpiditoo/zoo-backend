// ============================================================================
//  app.js  —  Il "COMPOSITION ROOT": qui montiamo tutti i pezzi insieme
// ============================================================================
//  Flusso dall'interno verso l'esterno:
//    Repository (DB) -> Service (regole) -> Controller (HTTP) -> Routes (URL) -> App
//
//  Costruire qui tutte le dipendenze (Composition Root) rende l'app testabile:
//  per i test basta ricreare questa catena con dei mock. E' separato da
//  server.js apposta, cosi' i test importano l'app senza aprire una porta.
// ============================================================================

import express from 'express';

import AnimalRepository from './repositories/AnimalRepository.js';
import EnclosureRepository from './repositories/EnclosureRepository.js';
import KeeperRepository from './repositories/KeeperRepository.js';

import AnimalService from './services/AnimalService.js';
import EnclosureService from './services/EnclosureService.js';
import KeeperService from './services/KeeperService.js';

import AnimalController from './controllers/AnimalController.js';
import EnclosureController from './controllers/EnclosureController.js';
import KeeperController from './controllers/KeeperController.js';

import createAnimalRouter from './routes/animalRoutes.js';
import createEnclosureRouter from './routes/enclosureRoutes.js';
import createKeeperRouter from './routes/keeperRoutes.js';

import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export default function createApp() {
  const app = express();

  // express.json() legge il body JSON e lo mette in req.body.
  app.use(express.json());

  // --- COSTRUZIONE DELLE DIPENDENZE (dall'interno verso l'esterno) ---
  const animalRepository = new AnimalRepository();
  const enclosureRepository = new EnclosureRepository();
  const keeperRepository = new KeeperRepository();

  const animalService = new AnimalService(animalRepository, enclosureRepository);
  const enclosureService = new EnclosureService(enclosureRepository);
  const keeperService = new KeeperService(keeperRepository);

  const animalController = new AnimalController(animalService);
  const enclosureController = new EnclosureController(enclosureService);
  const keeperController = new KeeperController(keeperService);
  // --- HEALTHCHECK ---
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // --- MONTAGGIO DELLE ROTTE ---
  app.use('/api/animals', createAnimalRouter(animalController));
  app.use('/api/enclosures', createEnclosureRouter(enclosureController));
  app.use('/api/keepers', createKeeperRouter(keeperController));
  // --- GESTIONE ERRORI (sempre per ULTIMI) ---
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
