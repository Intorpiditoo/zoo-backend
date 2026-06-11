// ============================================================================
//  AnimalService.js  —  La LOGICA DI BUSINESS degli animali
// ============================================================================
//  Il service e' il "cervello": sta tra il controller (HTTP) e il repository
//  (DB), e contiene le REGOLE (validazione, 404, capienza recinto).
//
//  Dependency Injection: riceve i repository nel costruttore invece di
//  crearseli da solo, cosi' nei test possiamo passargli dei mock.
// ============================================================================

import Animal from '../models/Animal.js';
import { NotFoundError, ValidationError, ConflictError } from '../errors/AppError.js';
import { dietaPerSpecie } from '../diets/Diet.js';

export default class AnimalService {
  constructor(animalRepository, enclosureRepository, auditLogger, notifier) {
    this.animalRepository = animalRepository;
    this.enclosureRepository = enclosureRepository;
    this.auditLogger = auditLogger; // 👈 nuova riga
    this.notifier = notifier; // 👈 nuova riga
  }

  async getAll() {
    return this.animalRepository.findAll();
  }

  async getById(id) {
    const animal = await this.animalRepository.findById(id);
    if (!animal) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }
    return animal;
  }

  // Calcola la razione di un animale in base alla sua specie.
  async getRazione(id) {
    const animal = await this.getById(id); // riusa il controllo 404 già scritto
    const dieta = dietaPerSpecie(animal.species);
    return {
      animale: animal.name,
      specie: animal.species,
      razione: dieta.razioneGiornaliera(animal),
    };
  }

  async create(payload) {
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

  async update(id, payload) {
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

  async delete(id) {
    const existing = await this.animalRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }
    await this.animalRepository.delete(id);
  }

  // Metodo privato (#): verifica che il recinto esista e non sia pieno.
  async #assertEnclosureHasRoom(enclosureId) {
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
