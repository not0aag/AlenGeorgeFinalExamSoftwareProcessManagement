import { prisma } from '../src/db.js';
import { seedDatabase } from '../src/seed.js';

seedDatabase({ reset: true })
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
