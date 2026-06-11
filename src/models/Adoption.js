// ============================================================================
//  Adoption.js  —  Il MODELLO DI DOMINIO "Adozione"
// =========================================================================

export default class Adoption {
  constructor({ id = null, sponsorName, type, animalId }) {
    this.id = id;
    this.sponsorName = sponsorName;
    this.type = type;
    this.animalId = animalId;
  }

  // --- COMPORTAMENTO 1: validazione ---
  validate() {
    const errors = [];

    if (!this.sponsorName || typeof this.sponsorName !== 'string') {
      errors.push("Il campo 'sponsorName' e' obbligatorio e deve essere una stringa.");
    }
    if (!this.type || typeof this.type !== 'string') {
      errors.push("Il campo 'type' e' obbligatorio e deve essere una stringa.");
    }
    if (this.type !== 'base' && this.type !== 'premium') {
      errors.push("Il tipo di adozione può essere solo 'base' o 'premium'");
    }

    if (!Number.isInteger(this.animalId) || this.animalId < 0 || !this.animalId) {
      errors.push("Il campo 'animalId' è obbligatorio e deve essere un intero >= 0.");
    }

    return errors; // vuoto = tutto ok
  }

  // --- COMPORTAMENTO 3: rappresentazione pubblica (la chiama res.json) ---
  toJSON() {
    return {
      id: this.id,
      sponsorName: this.sponsorName,
      type: this.type,
      animalId: this.animalId,
    };
  }

  // --- FACTORY: da riga del DB a istanza Adoption (metodo statico) ---
  static fromPrisma(record) {
    if (!record) return null;
    const adoption = new Adoption({
      id: record.id,
      sponsorName: record.sponsorName,
      type: record.type,
      animalId: record.animalId,
    });
    return adoption;
  }
}
