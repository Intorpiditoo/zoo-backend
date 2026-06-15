// src/notifiers/Notifier.js

// 1) L'ASTRAZIONE (il "contratto").
//    È una classe base che NON fa il lavoro vero: serve solo a fissare la regola
//    "chi notifica deve avere un metodo invia(messaggio)".
//    Se qualcuno crea un notificatore e si dimentica di scrivere invia(),
//    erediterà questo metodo che lancia un errore: un promemoria che dice
//    "devi implementarmi". (In Java/C# questa sarebbe una interface.)
export interface Notifier {
  invia(messaggio: string): void; // IL CONTRATTO, senza implementazione
}

// 2) UN'IMPLEMENTAZIONE CONCRETA.
//    "extends Notifier" = "è un tipo di Notifier", quindi rispetta il contratto.
//    Qui il "come" è semplice: scrive il messaggio nella console del server.
export class ConsoleNotifier implements Notifier {
  // "implements" = "rispetto il contratto"
  invia(messaggio: string): void {
    console.log('[NOTIFICA]', messaggio);
  }
}

// ESEMPIO (non serve scriverlo ora): un'altra implementazione dello stesso contratto.
export class EmailNotifier implements Notifier {
  invia(messaggio: string) {
    // qui andrebbe il codice vero per spedire un'email...
    console.log('📧 email inviata con il testo:', messaggio);
  }
}

// ESERCIZIO 5.6
export class FakeNotifier implements Notifier {
  inviati: string[];

  constructor() {
    this.inviati = [];
  }

  invia(messaggio: string) {
    this.inviati.push(messaggio);
  }
}
