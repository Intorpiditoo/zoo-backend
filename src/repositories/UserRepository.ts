// UserRepository.ts

import prisma from '../config/database.js';
import User from '../models/User.js';

export default class UserRepository {
  async findAll(): Promise<User[]> {
    const rows = await prisma.user.findMany({
      orderBy: { id: 'asc' },
    });
    return rows.map((row) => User.fromPrisma(row)!);
  }

  async findById(id: number): Promise<User | null> {
    const row = await prisma.user.findUnique({ where: { id } });
    return User.fromPrisma(row);
  }

  async findByRefreshToken(refreshToken: string): Promise<User | null> {
    const row = await prisma.user.findUnique({
      where: { refreshToken },
    });
    return User.fromPrisma(row);
  }

  async findByUsername(username: string): Promise<User | null> {
    const row = await prisma.user.findUnique({
      where: { username },
    });

    return User.fromPrisma(row);
  }

  async create(data: User): Promise<User> {
    const row = await prisma.user.create({
      data: {
        username: data.username,
        password: data.password,
        role: data.role,
      },
    });
    return User.fromPrisma(row)!;
  }

  async update(id: number, data: Partial<User>): Promise<User> {
    const row = await prisma.user.update({
      where: { id },
      data,
    });
    return User.fromPrisma(row)!;
  }
}
