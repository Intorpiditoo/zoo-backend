import { Request, Response } from 'express';
import AuthService from '../services/AuthService.js';

export default class AuthController {
  constructor(private authService: AuthService) {}

  login = async (req: Request, res: Response): Promise<void> => {
    const token = await this.authService.login(req.body.username, req.body.password);

    res.status(200).json({
      token,
    });
  };
}
