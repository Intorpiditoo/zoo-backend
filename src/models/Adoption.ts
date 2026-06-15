// ============================================================================
//  Adoption.js  —  Il MODELLO DI DOMINIO "Adozione"
// =========================================================================

import type { Adoption as PrismaAdoption } from '@prisma/client';
import Animal from './Animal.js';

export interface AdoptionInput {
  id?: number | null;
  sponsorName: string;
  type: string;
  animalId: number;
}

export default class Adoption {
  id: number | null;
  sponsorName: string;
  type: string;
  animalId: number;
  constructor({ id = null, sponsorName, type, animalId }: AdoptionInput) {
    this.id = id;
    this.sponsorName = sponsorName;
    this.type = type;
    this.animalId = animalId;
  }

  // --- COMPORTAMENTO 1: validazione ---
  validate(): string[] {
    const errors = [];

    if (!this.sponsorName || typeof this.sponsorName !== 'string') {
      errors.push("Il campo 'sponsorName' e' obbligatorio e deve essere una stringa.");
    }
    if (!this.type || typeof this.type !== 'string') {
      errors.push("Il campo 'type' e' obbligatorio e deve essere una stringa.");
    }
    if (this.type !== 'base' && this.type !== 'premium') {
      errors.push("Il tipo di adozione può essere solo 'base' o 'premium'");
    }
    if (!this.animalId) {
      errors.push("Inserisci l'ID di un animale valido!");
    }

    return errors; // vuoto = tutto ok
  }

  // --- COMPORTAMENTO 3: rappresentazione pubblica (la chiama res.json) ---
  toJSON() {
    return {
      id: this.id,
      sponsorName: this.sponsorName,
      type: this.type,
      animalId: this.animalId,
    };
  }

  // --- FACTORY: da riga del DB a istanza Adoption (metodo statico) ---
  static fromPrisma(record: PrismaAdoption | null): Adoption | null {
    if (!record) return null;
    const adoption = new Adoption({
      id: record.id,
      sponsorName: record.sponsorName,
      type: record.type,
      animalId: record.animalId,
    });
    return adoption;
  }
}
