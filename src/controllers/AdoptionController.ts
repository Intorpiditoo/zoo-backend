// ============================================================================
//  AdoptionController.js  —  Il "traduttore" tra HTTP e logica di business
// ============================================================================

import type { Request, Response } from 'express';
import type AdoptionService from '../services/AdoptionService.js';

export default class AdoptionController {
  constructor(private adoptionService: AdoptionService) {}

  // GET /api/adoptions
  getAll = async (req: Request, res: Response): Promise<void> => {
    const adoptions = await this.adoptionService.getAll();
    res.status(200).json(adoptions);
  };

  // GET /api/adoptions/:id
  getById = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id); // i params sono stringhe: convertiamo
    const adoption = await this.adoptionService.getById(id);
    res.status(200).json(adoption);
  };

  // POST /api/adoptions
  create = async (req: Request, res: Response): Promise<void> => {
    const created = await this.adoptionService.create(req.body);
    res.status(201).json(created); // 201 = Created
  };
}
