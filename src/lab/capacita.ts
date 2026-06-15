// src/lab/capacita.js — si esegue con:  node src/lab/capacita.js

// Lo "stampo" base: un animale ha solo un nome, nessuna abilità speciale.
class Animale {
  protected nome: string;

  constructor(nome: string) {
    this.nome = nome;
  }
}

// Due CAPACITÀ separate (mixin). Ognuna aggiunge UN metodo a una classe data.
// Le daremo solo agli animali che le possiedono davvero.
// prettier-ignore
const Nuotatore = (Base: any) => class extends Base {
  nuota() { return `${this.nome} nuota`; }
};
// prettier-ignore
const Volatore = (Base: any) => class extends Base {
  vola() { return `${this.nome} vola`; }
};
// prettier-ignore
const Scalatore = (Base: any) => class extends Base {
    arrampica() {return `${this.nome} scala` }
}

const Pippo = new Animale('Pippo');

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

// DA ERRORE IN QUANTO IL LEONE NON PUO' VOLARE
console.log('Il leone ha vola()? No', typeof (new Leone('Leo') as any).vola === 'undefined');
