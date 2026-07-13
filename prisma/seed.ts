// ============================================================================
//  seed.js  —  Popola il database con dati di esempio
// ============================================================================
//  "Seed" = seme. Serve a partire con un database gia' pieno di dati realistici
//  cosi' puoi subito provare le GET senza dover prima creare tutto a mano.
//  Lo si lancia con: npm run seed
//
//  E' idempotente "soft": prima pulisce le tabelle e poi reinserisce, cosi'
//  rilanciandolo non si accumulano duplicati.
// ============================================================================

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Inizio seeding...');

  // Pulizia: prima le adozioni (lato "molti" rispetto agli animali),
  // poi gli animali (lato "molti" rispetto a recinti/guardiani),
  // poi recinti e guardiani (lato "uno").
  await prisma.user.deleteMany();
  await prisma.adoption.deleteMany();
  await prisma.animal.deleteMany();
  await prisma.enclosure.deleteMany();
  await prisma.keeper.deleteMany();

  // --- UTENTI ---
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  await prisma.user.create({
    data: { username: 'Pippofranco', password: adminPassword, role: 'admin' },
  });

  await prisma.user.create({
    data: { username: 'Gianfranco', password: userPassword, role: 'user' },
  });

  // --- GUARDIANI ---
  const mario = await prisma.keeper.create({ data: { name: 'Mario', shift: 'Mattino' } });
  const giorgio = await prisma.keeper.create({ data: { name: 'Giorgio', shift: 'Mattino' } });
  const luisa = await prisma.keeper.create({ data: { name: 'Luisa', shift: 'Pomeriggio' } });
  const carlo = await prisma.keeper.create({ data: { name: 'Carlo', shift: 'Notte' } });

  // --- RECINTI + ANIMALI ---
  const savana = await prisma.enclosure.create({
    data: {
      name: 'Savana',
      habitat: 'savana',
      capacity: 10,
      animals: {
        create: [
          { name: 'Leo', species: 'Leone', age: 5, weightKg: 190.5, keeperId: mario.id },
          { name: 'Zara', species: 'Zebra', age: 3, weightKg: 320.0, keeperId: mario.id },
          { name: 'Gigi', species: 'Giraffa', age: 7, weightKg: 800.0, keeperId: giorgio.id },
          { name: 'Nala', species: 'Leonessa', age: 4, weightKg: 150.0, keeperId: mario.id },
        ],
      },
    },
  });

  const foresta = await prisma.enclosure.create({
    data: {
      name: 'Foresta Tropicale',
      habitat: 'foresta',
      capacity: 6,
      animals: {
        create: [
          { name: 'Kong', species: 'Gorilla', age: 12, weightKg: 160.0, keeperId: luisa.id },
          { name: 'Rio', species: 'Pappagallo', age: 2, weightKg: 0.4, keeperId: luisa.id },
        ],
      },
    },
  });

  const montagna = await prisma.enclosure.create({
    data: {
      name: 'Rifugio Montano',
      habitat: 'montagna',
      capacity: 8,
      animals: {
        create: [
          { name: 'Bruno', species: 'Orso', age: 6, weightKg: 250.0, keeperId: carlo.id },
          { name: 'Stella', species: 'Capra', age: 3, weightKg: 60.0, keeperId: carlo.id },
        ],
      },
    },
  });

  // Un recinto vuoto (caso "zero animali").
  const acquario = await prisma.enclosure.create({
    data: { name: 'Acquario', habitat: 'acquatico', capacity: 20 },
  });

  // Un animale SENZA recinto ma CON guardiano (relazione enclosure opzionale).
  const pingu = await prisma.animal.create({
    data: { name: 'Pingu', species: 'Pinguino', age: 1, weightKg: 4.5, keeperId: carlo.id },
  });

  // --- ADOZIONI ---
  // Recuperiamo gli id degli animali appena creati per collegarli alle adozioni.
  const leo = await prisma.animal.findFirstOrThrow({ where: { name: 'Leo' } });
  const zara = await prisma.animal.findFirstOrThrow({ where: { name: 'Zara' } });
  const kong = await prisma.animal.findFirstOrThrow({ where: { name: 'Kong' } });
  const bruno = await prisma.animal.findFirstOrThrow({ where: { name: 'Bruno' } });

  await prisma.adoption.create({
    data: { sponsorName: 'Federico', type: 'premium', animalId: leo.id },
  });
  await prisma.adoption.create({
    data: { sponsorName: 'Anna', type: 'base', animalId: zara.id },
  });
  await prisma.adoption.create({
    data: { sponsorName: 'Federico', type: 'base', animalId: kong.id },
  });
  await prisma.adoption.create({
    data: { sponsorName: 'Giulia', type: 'premium', animalId: pingu.id },
  });
  await prisma.adoption.create({
    data: { sponsorName: 'Giulia', type: 'base', animalId: bruno.id },
  });

  console.log('✅ Seeding completato:');
  console.log(
    `   Recinti creati: ${savana.name}, ${foresta.name}, ${montagna.name}, ${acquario.name}`,
  );
  console.log('   Animali creati: 9 (di cui 1 senza recinto)');
  console.log('   Guardiani creati: 4');
  console.log('   Adozioni creati: 5');
  console.log('   Utenti creati: 2 (1 admin, 1 user)');
}

main()
  .catch((e) => {
    console.error('❌ Errore durante il seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
