// ============================================================================
//  KeeperService.js  —  La LOGICA DI BUSINESS dei keeper
// ============================================================================

import Keeper, { type KeeperInput } from '../models/Keeper.js';
import { NotFoundError, ValidationError, ConflictError } from '../errors/AppError.js';
import KeeperRepository from '../repositories/KeeperRepository.js';

export default class KeeperService {
  constructor(private keeperRepository: KeeperRepository) {}

  async getAll(): Promise<Keeper[]> {
    return this.keeperRepository.findAll();
  }

  async getById(id: number): Promise<Keeper> {
    const keeper = await this.keeperRepository.findById(id);
    if (!keeper) {
      throw new NotFoundError(`Guardiano con id ${id} non trovato.`);
    }
    return keeper;
  }

  async getByName(name: string): Promise<Keeper[]> {
    const keepers = await this.keeperRepository.findByName(name);
    if (!keepers || keepers.length === 0) {
      throw new NotFoundError(`Guardiano con nome ${name} non trovato.`);
    }
    return keepers;
  }
  async getByShift(shift: string): Promise<Keeper[]> {
    const keepers = await this.keeperRepository.findByShift(shift);
    if (!keepers || keepers.length === 0) {
      throw new NotFoundError(`Guardiano con il turno ${shift} non trovato.`);
    }
    return keepers;
  }

  async create(payload: KeeperInput): Promise<Keeper> {
    const keeper = new Keeper(payload);
    const errors = keeper.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    return this.keeperRepository.create(keeper);
  }

  async update(id: number, payload: KeeperInput): Promise<Keeper> {
    const existing = await this.keeperRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Guardiano con id ${id} non trovato.`);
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

  async delete(id: number): Promise<void> {
    const existing = await this.keeperRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Guardiano con id ${id} non trovato.`);
    }
    await this.keeperRepository.delete(id);
  }
}
