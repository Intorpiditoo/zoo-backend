import { Request, Response } from 'express';
import AuthService from '../services/AuthService.js';

export default class AuthController {
  constructor(private authService: AuthService) {}

  login = async (req: Request, res: Response): Promise<void> => {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({
        message: 'Nome utente e password sono obbligatori',
      });
      return;
    }
    const token = await this.authService.login(username, password);

    res.status(200).json({ token });
  };
}
