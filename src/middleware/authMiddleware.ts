import { Request, Response, NextFunction } from 'express';
import { validate as uuidValidate, version as uuidVersion } from 'uuid';
import jwt, { JwtPayload as JwtBasePayload } from 'jsonwebtoken';

// Definizione dell'interfaccia JwtPayload utilizzando l'interfaccia JwtBasePayload di jsonwebtoken
// In quanto contiene i campi standard del payload JWT (iss, aud, jti) più i campi personalizzati id, username e role.
interface JwtPayload extends JwtBasePayload {
  id: number;
  username: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export default function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  // Controllo se l'header di autorizzazione è presente
  if (!authHeader) {
    res.status(401).json({
      message: '401 Non autenticato - Token mancante',
    });
    return;
  }

  // Controllo del formato dell'header di autorizzazione
  const parts = authHeader.split(' ');

  // Controllo se l'header di autorizzazione è nel formato corretto "Bearer <token>"
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res.status(401).json({
      message: '401 Non autenticato - Formato token non valido',
    });
    return;
  }

  // Estrazione del token dalla stringa di autorizzazione
  const token = parts[1];

  // Controllo se la variabile d'ambiente JWT_SECRET è configurata
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      message: '500 Internal Server Error - JWT_SECRET non configurato',
    });
    return;
  }

  try {
    // Verifica del token e decodifica del payload
    const decoded = jwt.verify(token, secret, {
      issuer: 'zoo-backend-api',
      audience: 'zoo-api',
    });

    // Controllo se il payload decodificato è un oggetto (JwtPayload) e non una stringa
    if (typeof decoded === 'string') {
      res.status(403).json({
        message: '403 Non autorizzato - Token non valido',
      });
      return;
    }

    // Controllo dei campi obbligatori nel payload del token
    if (
      !decoded.id ||
      !decoded.username ||
      !decoded.role ||
      !decoded.iss ||
      !decoded.aud ||
      !decoded.jti
    ) {
      res.status(403).json({
        message: '403 Non autorizzato - Campi del token mancanti o non validi',
      });
      return;
    }

    // Controllo se il campo jti è un UUID valido di versione 4
    if (!uuidValidate(decoded.jti) || uuidVersion(decoded.jti) !== 4) {
      res.status(403).json({
        message: '403 Non autorizzato - jti non valido',
      });
      return;
    }

    req.user = decoded as JwtPayload;

    next();
  } catch (error) {
    // Gestione degli errori di verifica del token specifici di jsonwebtoken
    if (error instanceof jwt.TokenExpiredError) {
      res.status(403).json({
        message: '403 Non autorizzato - Token scaduto',
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(403).json({
        message: '403 Non autorizzato - Token non valido',
      });
      return;
    }
    // Gestione di eventuali altri errori imprevisti
    res.status(403).json({
      message: '403 Non autorizzato',
    });
  }
}
