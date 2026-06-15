export class AppError extends Error {
  // In modalità strict le proprietà vanno DICHIARATE (con il loro tipo) prima di
  // usarle: è la differenza più visibile rispetto a JavaScript. Da qui in poi TS
  // sa che statusCode è un numero e ce lo verifica ovunque.
  statusCode: number;
  isOperational: boolean;

  // I parametri sono tipizzati: message è una stringa, statusCode un numero
  // (con valore di default 500 se non passato).
  constructor(message: string, statusCode = 500) {
    super(message); // inizializza la classe Error col messaggio
    this.name = this.constructor.name; // es. "NotFoundError" invece di "Error"
    this.statusCode = statusCode;
    this.isOperational = true; // errore "previsto", non un bug del codice
    Error.captureStackTrace(this, this.constructor);
  }
}

// Le sottoclassi non cambiano rispetto a JS: ereditano statusCode/isOperational
// e fissano solo il proprio codice HTTP. (Ecco di nuovo l'ereditarietà al lavoro.)
export class NotFoundError extends AppError {
  constructor(message = 'Risorsa non trovata') {
    super(message, 404);
  }
}
export class ValidationError extends AppError {
  constructor(message = 'Dati non validi') {
    super(message, 400);
  }
}
export class ConflictError extends AppError {
  constructor(message = 'Conflitto con lo stato attuale della risorsa') {
    super(message, 409);
  }
}
