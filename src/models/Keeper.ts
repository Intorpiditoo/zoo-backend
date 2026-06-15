// ============================================================================
//  Keeper.js  —  Il MODELLO DI DOMINIO "Keepere" (una classe pura)
// ============================================================================
//  Differenza chiave:
//   - Il "model" di Prisma (schema.prisma) descrive la TABELLA del database.
//   - Questa classe Keeper descrive l'keepere nella LOGICA dell'app: dati +
//     comportamenti (validazione, regole, come si presenta verso l'esterno).
// ============================================================================

import type { Keeper as PrismaKeeper } from '@prisma/client';
import Animal from './Animal.js';

export interface KeeperInput {
  id?: number | null;
  name: string;
  shift: string;
  animals?: Animal[];
}

export default class Keeper {
  id: number | null;
  name: string;
  shift: string;
  animals: Animal[];
  constructor({ id = null, name, shift, animals = [] }: KeeperInput) {
    this.id = id;
    this.name = name;
    this.shift = shift;
    this.animals = animals; // puo' arrivare dalla join di Prisma
  }

  // --- COMPORTAMENTO 1: validazione ---
  validate(): string[] {
    const errors = [];

    if (!this.name || typeof this.name !== 'string') {
      errors.push("Il campo 'name' e' obbligatorio e deve essere una stringa.");
    }
    if (!this.shift || typeof this.shift !== 'string') {
      errors.push("Il campo 'shift' e' obbligatorio e deve essere una stringa.");
    }

    return errors; // vuoto = tutto ok
  }

  // --- COMPORTAMENTO 3: rappresentazione pubblica (la chiama res.json) ---
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      shift: this.shift,
      animals: this.animals?.map((a) => ({
        id: a.id,
        name: a.name,
        species: a.species,
        age: a.age,
      })),
    };
  }

  // --- FACTORY: da riga del DB a istanza Keeper (metodo statico) ---
  static fromPrisma(record: PrismaKeeper | null): Keeper | null {
    if (!record) return null;
    return new Keeper({
      id: record.id,
      name: record.name,
      shift: record.shift,
      animals: record.animals?.map(Animal.fromPrisma).filter((a): a is Animal => a !== null) ?? [],
    });
  }
}
