import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

// Enable WAL mode for SQLite to improve performance and concurrency
// This is crucial for a production environment to prevent "Database is locked" errors
async function enableWAL() {
  try {
    await prisma.$executeRawUnsafe('PRAGMA journal_mode=WAL;');
    await prisma.$executeRawUnsafe('PRAGMA synchronous=NORMAL;');
  } catch (error) {
    console.error('Error enabling WAL mode:', error);
  }
}

enableWAL();

export default prisma;
