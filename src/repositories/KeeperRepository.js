// ============================================================================
//  KeeperRepository.js  —  L'UNICO posto che parla col DB (per i keeper)
// ============================================================================

import prisma from '../config/database.js';
import Keeper from '../models/Keeper.js';

export default class KeeperRepository {
  async findAll() {
    const rows = await prisma.keeper.findMany({
      include: { animals: true },
      orderBy: { id: 'asc' },
    });
    return rows.map(Keeper.fromPrisma);
  }

  async findById(id) {
    const row = await prisma.keeper.findUnique({
      where: { id },
      include: { animals: true },
    });
    return Keeper.fromPrisma(row);
  }

  async findByName(name) {
    const row = await prisma.keeper.findUnique({ where: { name } });
    return Keeper.fromPrisma(row);
  }

  async findByShift(shift) {
    const row = await prisma.keeper.findUnique({ where: { shift } });
    return Keeper.fromPrisma(row);
  }

  async create(data) {
    const row = await prisma.keeper.create({
      data: {
        name: data.name,
        shift: data.shift,
      },
      include: { animals: true },
    });
    return Keeper.fromPrisma(row);
  }

  async update(id, data) {
    const row = await prisma.keeper.update({
      where: { id },
      data,
      include: { animals: true },
    });
    return Keeper.fromPrisma(row);
  }

  async delete(id) {
    await prisma.keeper.delete({ where: { id } });
  }
}
