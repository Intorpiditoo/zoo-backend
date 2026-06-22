// ============================================================================
//  AnimalService.js  —  La LOGICA DI BUSINESS degli animali
// ============================================================================
//  Il service e' il "cervello": sta tra il controller (HTTP) e il repository
//  (DB), e contiene le REGOLE (validazione, 404, capienza recinto).
//
//  Dependency Injection: riceve i repository nel costruttore invece di
//  crearseli da solo, cosi' nei test possiamo passargli dei mock.
// ============================================================================

import Animal, { type AnimalInput } from '../models/Animal.js';
import type AnimalRepository from '../repositories/AnimalRepository.js';
import type EnclosureRepository from '../repositories/EnclosureRepository.js';
import type AuditLogger from './AuditLogger.js';
import type { Notifier } from '../notifiers/Notifier.js';
import { dietaPerSpecie } from '../diets/Diet.js';
import { NotFoundError, ValidationError, ConflictError } from '../errors/AppError.js';

export default class AnimalService {
  constructor(
    private animalRepository: AnimalRepository,
    private enclosureRepository: EnclosureRepository,
    private auditLogger: AuditLogger,
    private notifier: Notifier,
  ) {}

  async getAll(): Promise<Animal[]> {
    return this.animalRepository.findAll();
  }

  async getById(id: number): Promise<Animal> {
    const animal = await this.animalRepository.findById(id);
    if (!animal) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }
    return animal;
  }

  async getAdults(): Promise<Animal[]> {
    const animals = await this.animalRepository.findAll();
    return animals.filter((animal) => animal.isAdult());
  }

  // Calcola la razione di un animale in base alla sua specie.
  async getRazione(id: number): Promise<{ animale: string; specie: string; razione: unknown }> {
    const animal = await this.getById(id); // riusa il controllo 404 già scritto
    const dieta = dietaPerSpecie(animal.species);
    return {
      animale: animal.name,
      specie: animal.species,
      razione: dieta.razioneGiornaliera(animal),
    };
  }

  async create(payload: AnimalInput): Promise<Animal> {
    const animal = new Animal(payload);
    const errors = animal.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    if (animal.enclosureId != null) {
      await this.#assertEnclosureHasRoom(animal.enclosureId);
    }

    // 3) Salviamo tramite il repository.
    const creato = await this.animalRepository.create(animal);
    // 4) Registriamo l'evento. Il service NON sa COME si logga: chiede e basta.
    this.auditLogger.log('ANIMALE_CREATO', { id: creato.id, nome: creato.name });

    // Se l'animale è in un recinto, controlliamo se ora è pieno e avvisiamo.
    if (creato.enclosureId != null) {
      const recinto = await this.enclosureRepository.findById(creato.enclosureId);
      if (recinto && recinto.isFull()) {
        this.notifier.invia(`Il recinto "${recinto.name}" è ora pieno!`);
      }
    }
    return creato;
  }

  async update(id: number, payload: Partial<AnimalInput>): Promise<Animal> {
    const existing = await this.animalRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }

    const merged = new Animal({ ...existing, ...payload, id });
    const errors = merged.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }

    if (payload.enclosureId != null && payload.enclosureId !== existing.enclosureId) {
      await this.#assertEnclosureHasRoom(payload.enclosureId);
    }

    return this.animalRepository.update(id, {
      name: merged.name,
      species: merged.species,
      age: merged.age,
      weightKg: merged.weightKg, // 👈 nuovo
      enclosureId: merged.enclosureId,
    });
  }

  async delete(id: number): Promise<void> {
    const existing = await this.animalRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }
    await this.animalRepository.delete(id);
  }

  // Metodo privato (#): verifica che il recinto esista e non sia pieno.
  async #assertEnclosureHasRoom(enclosureId: number): Promise<void> {
    const enclosure = await this.enclosureRepository.findById(enclosureId);
    if (!enclosure) {
      throw new ValidationError(`Il recinto con id ${enclosureId} non esiste.`);
    }
    if (enclosure.isFull()) {
      throw new ConflictError(
        `Il recinto "${enclosure.name}" e' pieno (capienza ${enclosure.capacity}).`,
      );
    }
  }
}
