// ============================================================================
//  AnimalRepository.js  —  L'UNICO posto che parla col DB (per gli animali)
// ============================================================================
//  Pattern "Repository": isoliamo l'accesso ai dati in una classe dedicata.
//  Vantaggi: il resto dell'app non sa nulla di Prisma; i metodi hanno nomi di
//  dominio (findAll, create...); ogni record che esce diventa un'istanza Animal.
// ============================================================================

import prisma from '../config/database.js';
import Animal from '../models/Animal.js';

export default class AnimalRepository {
  // "Promise<Animal[]>" = una promessa che, risolta, dà un array di Animal.
  // Annotare i ritorni è il regalo più grande: l'editor sa SEMPRE cosa torna ogni metodo.
  async findAll(): Promise<Animal[]> {
    const rows = await prisma.animal.findMany({
      include: { enclosure: true },
      orderBy: { id: 'asc' },
    });
    // fromPrisma può restituire null SOLO se la riga è null: qui le righe esistono,
    // quindi con "!" (non-null assertion) diciamo a TS "fidati, qui è un Animal".
    return rows.map((row) => Animal.fromPrisma(row)!);
  }

  // "Animal | null": findById può non trovare nulla. Il tipo costringe chi lo usa
  // (il service) a gestire il caso "non trovato" — niente più null dimenticati.
  async findById(id: number): Promise<Animal | null> {
    const row = await prisma.animal.findUnique({
      where: { id },
      include: { enclosure: true },
    });
    return Animal.fromPrisma(row);
  }

  async findAdults(): Promise<Animal[]> {
    const rows = await prisma.animal.findMany({ include: { enclosure: true } });
    return rows.map((row) => Animal.fromPrisma(row)!).filter((animal) => animal.isAdult());
  }

  /*
  Qua il filtraggio dell'eta lo fa il DB (più efficiente), ma non possiamo usare "isAdult()" perché Prisma non sa di questa funzione.
  1) Se vogliamo filtrare in DB, dobbiamo duplicare la logica di isAdult() (>= 2 anni) in questa query.
  2) Se vogliamo usare isAdult(), dobbiamo prendere tutti gli animali e poi filtrare in JS (meno efficiente).

  Esempio di query con filtro in DB:
  async findAdults(): Promise<Animal[]> {
  const rows = await prisma.animal.findMany({
    include: { enclosure: true },
    where: { age: { gte: 2 } }, // >= 2 anni
    orderBy: { id: 'asc' },
  });
  return rows.map((row) => Animal.fromPrisma(row)!);
}
*/

  async create(data: Animal): Promise<Animal> {
    const row = await prisma.animal.create({
      data: {
        name: data.name,
        species: data.species,
        age: data.age,
        weightKg: data.weightKg ?? null, // salva il peso (null se non fornito)
        enclosureId: data.enclosureId ?? null,
      },
      include: { enclosure: true },
    });
    return Animal.fromPrisma(row)!;
  }

  // "Partial<Animal>" = un oggetto con ALCUNI campi di Animal (tutti opzionali):
  // negli update non siamo obbligati a passarli tutti. È un "tipo di utilità" di TS.
  async update(id: number, data: Partial<Animal>): Promise<Animal> {
    const row = await prisma.animal.update({
      where: { id },
      data,
      include: { enclosure: true },
    });
    return Animal.fromPrisma(row)!;
  }

  // "Promise<void>": non restituisce nulla, fa solo l'effetto (cancella).
  async delete(id: number): Promise<void> {
    await prisma.animal.delete({ where: { id } });
  }
}
