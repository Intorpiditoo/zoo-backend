// ============================================================================
//  KeeperService.js  —  La LOGICA DI BUSINESS degli keeper
// ============================================================================
//  Il service e' il "cervello": sta tra il controller (HTTP) e il repository
//  (DB), e contiene le REGOLE (validazione, 404, capienza recinto).
//
//  Dependency Injection: riceve i repository nel costruttore invece di
//  crearseli da solo, cosi' nei test possiamo passargli dei mock.
// ============================================================================

import Keeper from '../models/Keeper.js';
import { NotFoundError, ValidationError, ConflictError } from '../errors/AppError.js';

export default class KeeperService {
  constructor(keeperRepository) {
    this.keeperRepository = keeperRepository;
  }

  async getAll() {
    return this.keeperRepository.findAll();
  }

  async getById(id) {
    const keeper = await this.keeperRepository.findById(id);
    if (!keeper) {
      throw new NotFoundError(`Keepere con id ${id} non trovato.`);
    }
    return keeper;
  }

  async create(payload) {
    const keeper = new Keeper(payload);
    const errors = keeper.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    return this.keeperRepository.create(keeper);
  }

  async update(id, payload) {
    const existing = await this.keeperRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Keepere con id ${id} non trovato.`);
    }

    const merged = new Keeper({ ...existing, ...payload, id });
    const errors = merged.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    return this.keeperRepository.update(id, {
      name: merged.name,
      shift: merged.shift,
    });
  }

  async delete(id) {
    const existing = await this.keeperRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Keepere con id ${id} non trovato.`);
    }
    await this.keeperRepository.delete(id);
  }
}
