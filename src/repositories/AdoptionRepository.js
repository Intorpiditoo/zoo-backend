// ============================================================================
//  AdoptionRepository.js  —  UNICO posto che parla col DB (per le adozioni)
// ============================================================================

import prisma from '../config/database.js';
import Adoption from '../models/Adoption.js';

export default class AdoptionRepository {
  async findAll() {
    const rows = await prisma.adoption.findMany({
      orderBy: { id: 'asc' },
    });
    return rows.map(Adoption.fromPrisma);
  }

  async findById(id) {
    const row = await prisma.adoption.findUnique({
      where: { id },
    });
    return Adoption.fromPrisma(row);
  }

  async create(data) {
    const row = await prisma.adoption.create({
      data: {
        sponsorName: data.sponsorName,
        type: data.type,
        animalId: data.animalId ?? null,
      },
    });
    return Adoption.fromPrisma(row);
  }
}
