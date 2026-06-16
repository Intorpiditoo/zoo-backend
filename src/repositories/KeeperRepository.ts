// ============================================================================
//  KeeperRepository.js  —  L'UNICO posto che parla col DB (per i keeper)
// ============================================================================

import prisma from '../config/database.js';
import Keeper from '../models/Keeper.js';

export default class KeeperRepository {
  async findAll(): Promise<Keeper[]> {
    const rows = await prisma.keeper.findMany({
      include: { animals: true },
      orderBy: { id: 'asc' },
    });
    return rows.map((row) => Keeper.fromPrisma(row)!);
  }

  async findById(id: number): Promise<Keeper | null> {
    const row = await prisma.keeper.findUnique({
      where: { id },
      include: { animals: true },
    });
    return Keeper.fromPrisma(row);
  }

  async findByName(name: string): Promise<Keeper[] | null> {
    const rows = await prisma.keeper.findMany({ where: { name } });
    return rows.map((r) => Keeper.fromPrisma(r)!);
  }

  async findByShift(shift: string): Promise<Keeper[] | null> {
    const rows = await prisma.keeper.findMany({ where: { shift } });
    return rows.map((r) => Keeper.fromPrisma(r)!);
  }

  async create(data: Keeper): Promise<Keeper> {
    const row = await prisma.keeper.create({
      data: {
        name: data.name,
        shift: data.shift,
      },
      include: { animals: true },
    });
    return Keeper.fromPrisma(row)!;
  }

  async update(id: number, data: Partial<Keeper>): Promise<Keeper> {
    const row = await prisma.keeper.update({
      where: { id },
      data,
      include: { animals: true },
    });
    return Keeper.fromPrisma(row)!;
  }

  async delete(id: number): Promise<void> {
    await prisma.keeper.delete({ where: { id } });
  }
}
