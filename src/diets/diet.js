// src/diets/Diet.js
// Una classe base + una sottoclasse per ogni tipo di dieta (POLIMORFISMO).

export class Diet {
  // Metodo "contratto": ogni sottoclasse lo riscrive a modo suo.
  razioneGiornaliera(animal) {
    throw new Error('Implementami in una sottoclasse');
  }
}

export class Carnivoro extends Diet {
  razioneGiornaliera(animal) {
    return { tipo: 'carne', kg: animal.age * 2 };
  }
}
export class Erbivoro extends Diet {
  razioneGiornaliera(animal) {
    return { tipo: 'fieno', kg: 5 };
  }
}
export class Onnivoro extends Diet {
  razioneGiornaliera(animal) {
    return { tipo: 'misto', kg: 3 };
  }
}

export class Pescivoro extends Diet {
  razioneGiornaliera(animal) {
    return { tipo: 'pesce', kg: 4 };
  }
}

// Mappa: a ogni specie la sua dieta. Aggiungere una specie = aggiungere una riga.
const PER_SPECIE = {
  Leone: new Carnivoro(),
  Zebra: new Erbivoro(),
  Giraffa: new Erbivoro(),
  Gorilla: new Onnivoro(),
  Pappagallo: new Onnivoro(),
  Pinguino: new Pescivoro(),
};

export function dietaPerSpecie(species) {
  return PER_SPECIE[species] ?? new Erbivoro(); // default sensato
}
