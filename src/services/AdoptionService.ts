// ============================================================================
//  AdoptionService.js  —  La LOGICA DI BUSINESS delle adozioni
// ============================================================================

import Adoption, { AdoptionInput } from '../models/Adoption.js';
import type AdoptionRepository from '../repositories/AdoptionRepository.js';
import type AnimalRepository from '../repositories/AnimalRepository.js';
import type AuditLogger from './AuditLogger.js';
import type { Notifier } from '../notifiers/Notifier.js';
import { NotFoundError, ValidationError, ConflictError } from '../errors/AppError.js';

export default class AdoptionService {
  constructor(
    private adoptionRepository: AdoptionRepository,
    private animalRepository: AnimalRepository,
    private auditLogger: AuditLogger,
    private notifier: Notifier,
  ) {}

  async getAll(): Promise<Adoption[]> {
    return this.adoptionRepository.findAll();
  }

  async getById(id: number): Promise<Adoption> {
    const adoption = await this.adoptionRepository.findById(id);
    if (!adoption) {
      throw new NotFoundError(`Adoptione con id ${id} non trovato.`);
    }
    return adoption;
  }

  async create(payload: AdoptionInput): Promise<Adoption> {
    const adoption = new Adoption(payload);
    const errors = adoption.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    if (adoption.animalId != null) {
      await this.#assertAnimalExist(adoption.animalId);
    }

    // 3) Salviamo tramite il repository.
    const creato = await this.adoptionRepository.create(adoption);

    // 4) Registriamo l'evento. Il service NON sa COME si logga: chiede e basta.
    this.auditLogger.log('ADOZIONE_CREATA', {
      id: creato.id,
      nome: creato.sponsorName,
      tipo: creato.type,
      animale: creato.animalId,
    });

    if (creato.type === 'premium') {
      this.notifier.invia(`Grazie per aver scelto il formato PREMIUM`);
    }

    return creato;
  }

  // Metodo privato (#): verifica che l'animale esista.
  async #assertAnimalExist(animalId: number): Promise<void> {
    const animal = await this.animalRepository.findById(animalId);
    if (!animal) {
      throw new ValidationError(`L'animale con id ${animalId} non esiste.`);
    }
  }
}
