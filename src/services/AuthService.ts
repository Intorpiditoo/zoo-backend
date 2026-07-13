import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserRepository from '../repositories/UserRepository.js';

export default class AuthService {
  constructor(private userRepository: UserRepository) {}

  async login(username: string, password: string): Promise<string> {
    const user = await this.userRepository.findByUsername(username);

    if (!user) {
      throw new Error('Credenziali non valide');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new Error('Credenziali non valide');
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET non configurato');
    }

    return jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      secret,
      {
        expiresIn: '2h',
      },
    );
  }
}
