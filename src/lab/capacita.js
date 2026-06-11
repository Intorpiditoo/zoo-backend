// src/lab/capacita.js — si esegue con:  node src/lab/capacita.js

// Lo "stampo" base: un animale ha solo un nome, nessuna abilità speciale.
class Animale {
  constructor(nome) {
    this.nome = nome;
  }
}

// Due CAPACITÀ separate (mixin). Ognuna aggiunge UN metodo a una classe data.
// Le daremo solo agli animali che le possiedono davvero.
// prettier-ignore
const Nuotatore = (Base) => class extends Base {
  nuota() { return `${this.nome} nuota`; }
};
// prettier-ignore
const Volatore = (Base) => class extends Base {
  vola() { return `${this.nome} vola`; }
};
// prettier-ignore
const Scalatore = (Base) => class extends Base {
    arrampica() {return `${this.nome} scala` }
}

// Ora "componiamo" ogni animale con le capacità giuste:
class Pinguino extends Nuotatore(Animale) {} // solo nuotare
class Pappagallo extends Volatore(Animale) {} // solo volare
class Anatra extends Volatore(Nuotatore(Animale)) {} // nuotare E volare
class Leone extends Animale {} // nessuna delle due
class Gorilla extends Scalatore(Animale) {} // nessuna delle due

// Proviamo: ognuno sa fare solo ciò che gli abbiamo dato.
console.log(new Pinguino('Pingu').nuota()); // Pingu nuota
console.log(new Pappagallo('Rio').vola()); // Rio vola
const anatra = new Anatra('Duck');
console.log(anatra.nuota(), '+', anatra.vola()); // Duck nuota + Duck vola
console.log(new Gorilla('Harambe').arrampica()); // Harambe scala

// Il leone NON ha il metodo vola(): chiederne il "tipo" dà 'undefined',
// cioè "questo metodo qui non esiste". Ed è giusto così.
console.log('Il leone ha vola()?', typeof new Leone('Leo').vola);
