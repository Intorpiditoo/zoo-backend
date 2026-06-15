import { Prisma } from '@prisma/client';

export type EnclosureWithAnimals = Prisma.EnclosureGetPayload<{
  include: { animals: true };
}>;

export type AnimalWithEnclosure = Prisma.AnimalGetPayload<{
  include: { enclosure: true };
}>;
