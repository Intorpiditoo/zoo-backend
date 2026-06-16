// ============================================================================
//  EnclosureService.js  —  Logica di business dei recinti
// ============================================================================

import Enclosure, { EnclosureInput } from '../models/Enclosure.js';
import { NotFoundError, ValidationError, ConflictError } from '../errors/AppError.js';
import type EnclosureRepository from '../repositories/EnclosureRepository.js';

export default class EnclosureService {
  constructor(private enclosureRepository: EnclosureRepository) {}

  async getAll(): Promise<Enclosure[]> {
    return this.enclosureRepository.findAll();
  }

  async getById(id: number): Promise<Enclosure> {
    const enclosure = await this.enclosureRepository.findById(id);
    if (!enclosure) {
      throw new NotFoundError(`Recinto con id ${id} non trovato.`);
    }
    return enclosure;
  }
  async getByName(name: string): Promise<Enclosure> {
    const enclosure = await this.enclosureRepository.findByName(name);
    if (!enclosure) {
      throw new NotFoundError(`Recinto con nome ${name} non trovato.`);
    }
    return enclosure;
  }

  async create(payload: EnclosureInput): Promise<Enclosure> {
    const enclosure = new Enclosure(payload);
    const errors = enclosure.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    // name e' @unique: controlliamo prima per dare un 409 chiaro.
    const duplicate = await this.enclosureRepository.findByName(enclosure.name);
    if (duplicate) {
      throw new ConflictError(`Esiste gia' un recinto chiamato "${enclosure.name}".`);
    }

    return this.enclosureRepository.create(enclosure);
  }

  async update(id: number, payload: Partial<EnclosureInput>): Promise<Enclosure> {
    const existing = await this.enclosureRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Recinto con id ${id} non trovato.`);
    }

    const merged = new Enclosure({ ...existing, ...payload, id });
    const errors = merged.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    // Non si puo' ridurre la capienza sotto il numero di animali presenti.
    if (merged.capacity < existing.occupancy) {
      throw new ConflictError(
        `Capienza (${merged.capacity}) inferiore agli animali gia' presenti (${existing.occupancy}).`,
      );
    }

    return this.enclosureRepository.update(id, {
      name: merged.name,
      habitat: merged.habitat,
      capacity: merged.capacity,
    });
  }

  async delete(id: number): Promise<void> {
    const existing = await this.enclosureRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Recinto con id ${id} non trovato.`);
    }
    await this.enclosureRepository.delete(id);
  }
}
