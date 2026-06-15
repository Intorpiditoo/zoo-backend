// src/diets/Diet.js
// Una classe base + una sottoclasse per ogni tipo di dieta (POLIMORFISMO).

import type Animal from '../models/Animal.js';

export interface Razione {
  tipo: string;
  kg: number;
}

export class Diet {
  // Metodo "contratto": ogni sottoclasse lo riscrive a modo suo.
  razioneGiornaliera(animal: Animal): Razione {
    throw new Error('Implementami in una sottoclasse');
  }
}

export class Carnivoro extends Diet {
  razioneGiornaliera(animal: Animal): Razione {
    return { tipo: 'carne', kg: animal.age * 2 };
  }
}
export class Erbivoro extends Diet {
  razioneGiornaliera(animal: Animal): Razione {
    return { tipo: 'fieno', kg: 5 };
  }
}
export class Onnivoro extends Diet {
  razioneGiornaliera(animal: Animal): Razione {
    return { tipo: 'misto', kg: 3 };
  }
}

export class Pescivoro extends Diet {
  razioneGiornaliera(animal: Animal): Razione {
    return { tipo: 'pesce', kg: 4 };
  }
}

// Mappa: a ogni specie la sua dieta. Aggiungere una specie = aggiungere una riga.
const PER_SPECIE: Record<string, Diet> = {
  Leone: new Carnivoro(),
  Zebra: new Erbivoro(),
  Giraffa: new Erbivoro(),
  Gorilla: new Onnivoro(),
  Pappagallo: new Onnivoro(),
  Pinguino: new Pescivoro(),
};

export function dietaPerSpecie(species: string): Diet {
  return PER_SPECIE[species] ?? new Erbivoro();
}
