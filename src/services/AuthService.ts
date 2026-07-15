import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import UserRepository from '../repositories/UserRepository.js';

export default class AuthService {
  constructor(private userRepository: UserRepository) {}

  async login(username: string, password: string): Promise<string> {
    const user = await this.userRepository.findByUsername(username);

    // Controllo se l'utente esiste
    if (!user) {
      throw new Error('Nome utente non valido');
    }

    // Controllo se la password fornita corrisponde a quella memorizzata nel database
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new Error('Password non valida');
    }

    // Controllo se la variabile d'ambiente JWT_SECRET è configurata
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET non configurato');
    }

    // Generazione del token JWT con i campi personalizzati id, username e role
    return jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      secret, // Chiave segreta per firmare il token
      {
        // Opzioni del token JWT, tra cui issuer, audience, jwtid e expiresIn
        issuer: 'zoo-backend-api',
        audience: 'zoo-api',
        jwtid: uuidv4(),
        expiresIn: '1h',
      },
    );
  }
}
