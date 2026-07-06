import pino from 'pino';
export const logger = pino();

logger.info('Server avviato');
logger.warn('Recinto quasi pieno');
logger.error({ err }, 'Errore nel salvataggio'); // l'oggetto err viene loggato strutturato
