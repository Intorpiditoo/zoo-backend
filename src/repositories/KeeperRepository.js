// ============================================================================
//  KeeperRepository.js  —  L'UNICO posto che parla col DB (per i keeper)
// ============================================================================

import prisma from '../config/database.js';
import Keeper from '../models/Keeper.js';

export default class KeeperRepository {
  async findAll() {
    const rows = await prisma.keeper.findMany({
      orderBy: { id: 'asc' },
    });
    return rows.map(Keeper.fromPrisma);
  }

  async findById(id) {
    const row = await prisma.keeper.findUnique({
      where: { id },
    });
    return Keeper.fromPrisma(row);
  }

  async create(data) {
    const row = await prisma.keeper.create({
      data: {
        name: data.name,
        shift: data.shift,
      },
    });
    return Keeper.fromPrisma(row);
  }

  async update(id, data) {
    const row = await prisma.keeper.update({
      where: { id },
      data,
    });
    return Keeper.fromPrisma(row);
  }

  async delete(id) {
    await prisma.keeper.delete({ where: { id } });
  }
}
