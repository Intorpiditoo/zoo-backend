import bcrypt from 'bcrypt';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import UserRepository from '../repositories/UserRepository.js';

export default class AuthService {
  constructor(private userRepository: UserRepository) {}

  async login(
    username: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.userRepository.findByUsername(username);

    // Controllo se l'utente esiste
    if (!user) {
      throw new Error('400 Bad Request - Nome utente non valido');
    }

    // Controllo se la password fornita corrisponde a quella memorizzata nel database
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new Error('400 Bad Request - Password non valida');
    }

    // Controllo se la variabile d'ambiente JWT_SECRET è configurata
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('400 Bad Request - JWT_SECRET non configurato');
    }

    // Generazione del token JWT con i campi personalizzati id, username e role
    const accessToken = jwt.sign(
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
        expiresIn: '15m', // Il token scade dopo 15 minuti
      },
    );

    // Generazione del refresh token JWT
    const refreshToken = jwt.sign(
      {
        id: user.id,
      },
      secret, // Chiave segreta per firmare il token
      {
        issuer: 'zoo-backend-api',
        audience: 'zoo-api',
        jwtid: uuidv4(),
        expiresIn: '7d', // Il refresh token scade dopo 7 giorni
      },
    );

    return { accessToken, refreshToken };
  }

  // Metodo per rinnovare il token di accesso utilizzando un refresh token valido
  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    // Controllo se il refresh token è stato fornito
    if (!refreshToken) {
      throw new Error('400 Bad Request - Refresh token mancante');
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('400 Bad Request - JWT_SECRET non configurato');
    }

    // Controllo se il refresh token è valido e decodifico il payload
    const decoded = jwt.verify(refreshToken, secret, {
      issuer: 'zoo-backend-api',
      audience: 'zoo-api',
    });

    // Controllo se il payload decodificato è un oggetto (JwtPayload) e non una stringa
    if (typeof decoded === 'string') {
      throw new Error('400 Bad Request - Refresh token non valido');
    }

    const payload = decoded as JwtPayload;

    // Recupero l'utente dal database utilizzando l'id presente nel payload del refresh token
    const user = await this.userRepository.findById(payload.id);

    if (!user) {
      throw new Error('400 Bad Request - Utente non trovato');
    }

    // Generazione di un nuovo token di accesso
    const newAccessToken = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      secret,
      {
        issuer: 'zoo-backend-api',
        audience: 'zoo-api',
        jwtid: uuidv4(),
        expiresIn: '15m', // Il nuovo token scade dopo 15 minuti
      },
    );

    return { accessToken: newAccessToken };
  }
}
