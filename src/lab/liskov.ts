// src/lab/liskov.js — si esegue con:  node src/lab/liskov.js

// ---------------------------------------------------------------
// 1) Lo "stampo" base. Il contratto di verso() è: restituire il verso
//    dell'animale come testo (e non deve mai bloccare il programma).
// ---------------------------------------------------------------
class Animale {
  constructor(public nome: string) {}
  verso(): string {
    return '...';
  }
}

// Sottotipi ONESTI: ognuno è "un tipo di Animale" e rispetta il contratto,
// restituendo il proprio verso.
class Leone extends Animale {
  verso(): string {
    return 'Ruggito!';
  }
}

class Lupo extends Animale {
  verso(): string {
    return 'Ululato!';
  }
}
class Pappagallo extends Animale {
  verso(): string {
    return 'Ciao ciao!';
  }
}
class Serpente extends Animale {
  verso(): string {
    return 'Sssss';
  }
}

// ---------------------------------------------------------------
// 2) Il "consumatore": l'appello mattutino. Scorre la lista e chiama ogni
//    animale, SENZA sapere di che tipo sia: si fida del contratto verso().
// ---------------------------------------------------------------
function appelloMattutino(animali: Animale[]): void {
  for (const animale of animali) {
    console.log(`${animale.nome}: ${animale.verso()}`);
  }
}

// 3) Con sottotipi onesti l'appello funziona per tutti. Questa è la
//    sostituibilità di Liskov: dove serve un Animale, va bene ogni suo sottotipo.
console.log('--- Appello (sottotipi corretti) ---');
appelloMattutino([
  new Leone('Leo'),
  new Lupo('Lupin'),
  new Pappagallo('Rio'),
  new Serpente('Serpy'),
]);

// ---------------------------------------------------------------
// 4) Il sottotipo "bugiardo": invece di restituire un verso, ESPLODE.
//    Non rispetta il contratto del padre.
// ---------------------------------------------------------------
class PesceMuto extends Animale {
  verso(): string {
    throw new Error('I pesci non emettono versi!');
  } // 💥
}

console.log('--- Appello con un sottotipo che tradisce il contratto ---');
// try/catch SOLO per non far terminare bruscamente il programma e mostrare l'errore.
try {
  appelloMattutino([
    new Leone('Leo'),
    new PesceMuto('Nemo'), // 💥 qui l'appello si blocca...
    new Pappagallo('Rio'), // ...e Rio non verrà mai chiamato!
  ]);
} catch (e: any) {
  console.log('💥 Appello interrotto:', e.message);
}
