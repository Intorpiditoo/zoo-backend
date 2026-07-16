import { Router } from 'express';
import type AuthController from '../controllers/AuthController.js';

export default function createAuthRouter(authController: AuthController) {
  const router = Router();

  router.post('/login', authController.login);
  router.post('/refresh', authController.refresh);

  return router;
}
