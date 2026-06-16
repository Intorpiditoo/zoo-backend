// ============================================================================
//  EnclosureController.js  —  Controller HTTP dei recinti
// ============================================================================
//  Identico per struttura ad AnimalController: legge la richiesta, chiama il
//  service, risponde. Zero logica di business qui dentro.
// ============================================================================

import type { Request, Response } from 'express';
import type EnclosureService from '../services/EnclosureService.js';

export default class EnclosureController {
  constructor(private enclosureService: EnclosureService) {}

  getAll = async (req: Request, res: Response): Promise<void> => {
    const enclosures = await this.enclosureService.getAll();
    res.status(200).json(enclosures);
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const enclosure = await this.enclosureService.getById(id);
    res.status(200).json(enclosure);
  };

  getByName = async (req: Request, res: Response): Promise<void> => {
    const name = String(req.params.name);
    const enclosure = await this.enclosureService.getByName(name);
    res.status(200).json(enclosure);
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const created = await this.enclosureService.create(req.body);
    res.status(201).json(created);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const updated = await this.enclosureService.update(id, req.body);
    res.status(200).json(updated);
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    await this.enclosureService.delete(id);
    res.status(204).send();
  };
}
