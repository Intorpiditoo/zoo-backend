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
  async findAll() {
    const rows = await prisma.animal.findMany({
      include: { enclosure: true },
      include: { keeper: true },
      orderBy: { id: 'asc' },
    });
    return rows.map(Animal.fromPrisma);
  }

  async findById(id) {
    const row = await prisma.animal.findUnique({
      where: { id },
      include: { enclosure: true },
      include: { keeper: true },
    });
    return Animal.fromPrisma(row);
  }

  async create(data) {
    const row = await prisma.animal.create({
      data: {
        name: data.name,
        species: data.species,
        age: data.age,
        weightKg: data.weightKg ?? null, // 👈 nuovo
        enclosureId: data.enclosureId ?? null,
      },
      include: { enclosure: true },
      include: { keeper: true },
    });
    return Animal.fromPrisma(row);
  }

  async update(id, data) {
    const row = await prisma.animal.update({
      where: { id },
      data,
      include: { enclosure: true },
      include: { keeper: true },
    });
    return Animal.fromPrisma(row);
  }

  async delete(id) {
    await prisma.animal.delete({ where: { id } });
  }

  async countByEnclosure(enclosureId) {
    return prisma.animal.count({ where: { enclosureId } });
  }
}
