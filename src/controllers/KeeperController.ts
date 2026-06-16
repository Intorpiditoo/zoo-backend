// ============================================================================
//  KeeperController.js  —  Controller HTTP dei guardiani
// ============================================================================

import type { Request, Response } from 'express';
import type KeeperService from '../services/KeeperService.js';

export default class KeeperController {
  constructor(private keeperService: KeeperService) {}

  // GET /api/keepers
  getAll = async (req: Request, res: Response): Promise<void> => {
    const keepers = await this.keeperService.getAll();
    res.status(200).json(keepers);
  };

  // GET /api/keepers/:id
  getById = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id); // i params sono stringhe: convertiamo
    const keeper = await this.keeperService.getById(id);
    res.status(200).json(keeper);
  };

  // GET /api/keepers/name/:name
  getByName = async (req: Request, res: Response): Promise<void> => {
    const name = String(req.params.name);
    const keepers = await this.keeperService.getByName(name);
    res.status(200).json(keepers);
  };

  // GET /api/keepers/shift/:shift
  getByShift = async (req: Request, res: Response): Promise<void> => {
    const shift = String(req.params.shift);
    const keepers = await this.keeperService.getByShift(shift);
    res.status(200).json(keepers);
  };

  // POST /api/keepers
  create = async (req: Request, res: Response): Promise<void> => {
    const created = await this.keeperService.create(req.body);
    res.status(201).json(created); // 201 = Created
  };

  // PUT /api/keepers/:id
  update = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const updated = await this.keeperService.update(id, req.body);
    res.status(200).json(updated);
  };

  // DELETE /api/keepers/:id
  delete = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    await this.keeperService.delete(id);
    res.status(204).send(); // 204 = No Content
  };
}
