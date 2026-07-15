import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface JwtPayload {
  id: number;
  username: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export default function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      message: '401 Non autenticato - Token mancante',
    });
    return;
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res.status(401).json({
      message: '401 Non autenticato - Formato token non valido',
    });
    return;
  }

  const token = parts[1];

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      message: '500 Internal Server Error - JWT_SECRET non configurato',
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (typeof decoded === 'string') {
      res.status(403).json({
        message: '403 Non autorizzato - Token non valido',
      });
      return;
    }

    req.user = decoded as JwtPayload;

    next();
  } catch {
    res.status(403).json({
      message: '403 Non autorizzato - Token non valido o scaduto',
    });
  }
}
