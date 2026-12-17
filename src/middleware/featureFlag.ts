import { Request, Response, NextFunction } from 'express';

export default function featureFlag(req: Request, res: Response, next: NextFunction): void {
  if (process.env.NODE_ENV === 'production') {
    res.status(403).json({ error: '403 Non disponibile in produzione' });
    return;
  }
  next();
}
