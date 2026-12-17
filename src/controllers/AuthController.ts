import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import AuthService from '../services/AuthService.js';

export default class AuthController {
  constructor(private authService: AuthService) {}

  // Metodo per gestire la richiesta di login
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      // Estrazione del nome utente e della password dal corpo della richiesta
      const { username, password } = req.body;

      // Controllo se il nome utente e la password sono stati forniti
      if (!username || !password) {
        res.status(400).json({
          message: '400 Bad Request - Nome utente e password sono obbligatori',
        });
        return;
      }

      // Chiamata al servizio di autenticazione per effettuare il login
      const { accessToken, refreshToken } = await this.authService.login(username, password);

      // Restituzione dei token di accesso e refresh al client
      res.status(200).json({ accessToken, refreshToken });

      // In caso di errore, restituisce un messaggio di errore con lo stato 401 (Non autenticato)
    } catch (error) {
      res.status(401).json({
        message: error instanceof Error ? error.message : '401 Non autenticato - Login fallito',
      });
    }
  };

  // Metodo per gestire la richiesta di refresh del token
  refresh = async (req: Request, res: Response): Promise<void> => {
    try {
      // Estrazione del refresh token dal corpo della richiesta
      const { refreshToken } = req.body;

      // Controllo se il refresh token è stato fornito
      if (!refreshToken) {
        res.status(400).json({
          message: '400 Bad Request - Refresh token mancante',
        });
        return;
      }

      // Chiamata al servizio di autenticazione per rinnovare il token di accesso
      const { accessToken, refreshToken: newRefreshToken } =
        await this.authService.refresh(refreshToken);

      // Restituzione del nuovo token di accesso e del nuovo refresh token al client
      res.status(200).json({ accessToken, refreshToken: newRefreshToken });

      // In caso di errore, restituisce un messaggio di errore con lo stato 401 (Non autenticato)
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        res.status(401).json({
          message: '401 Non autenticato - Refresh token scaduto',
        });
        return;
      }

      res.status(401).json({
        message: '401 Non autenticato - Refresh token non valido',
      });
    }
  };
}
