import type { User as PrismaUser } from '@prisma/client';

export interface UserInput {
  id?: number | null;
  username: string;
  password: string;
  role?: string;
  refreshToken?: string | null;
}

export default class User {
  id: number | null;
  username: string;
  password: string;
  role: string;
  refreshToken: string | null;
  constructor({ id = null, username, password, role = 'user', refreshToken = null }: UserInput) {
    this.id = id;
    this.username = username;
    this.password = password;
    this.role = role;
    this.refreshToken = refreshToken;
  }

  // --- COMPORTAMENTO 1: validazione ---
  validate(): string[] {
    const errors = [];

    if (!this.username || typeof this.username !== 'string') {
      errors.push("Il campo 'username' e' obbligatorio e deve essere una stringa.");
    }

    if (!this.password || typeof this.password !== 'string') {
      errors.push("Il campo 'password' e' obbligatorio e deve essere una stringa.");
    }

    return errors;
  }

  toJSON() {
    return {
      id: this.id,
      username: this.username,
      role: this.role,
      refreshToken: this.refreshToken,
    };
  }

  static fromPrisma(record: PrismaUser | null): User | null {
    if (!record) return null;
    const user = new User({
      id: record.id,
      username: record.username,
      password: record.password,
      role: record.role,
      refreshToken: record.refreshToken,
    });
    return user;
  }
}
