import { PrismaClient } from '@prisma/client';

/**
 * Prisma Client singleton instance
 *
 * Ensures only one instance is created and reused across the application
 */
let prisma: PrismaClient;

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient({
    log: ['error'],
  });
} else {
  // In development, use a global variable to preserve the client across hot reloads
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: ['query', 'error', 'warn'],
    });
  }
  prisma = global.__prisma;
}

/**
 * Gracefully disconnect on app termination
 */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}

// Handle shutdown gracefully
process.on('beforeExit', async () => {
  await disconnectDatabase();
});

export { prisma };
export * from '@prisma/client';
