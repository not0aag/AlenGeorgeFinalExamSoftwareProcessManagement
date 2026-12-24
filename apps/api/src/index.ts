import { env } from './config.js';
import { buildApp } from './app.js';
import { prisma } from './db.js';
import { seedDatabase } from './seed.js';

async function main() {
  if (env.seedOnStart) {
    await seedDatabase({ reset: false });
  }

  const app = await buildApp();
  await app.listen({ port: env.port, host: env.host });
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
