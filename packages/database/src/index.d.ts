import { PrismaClient } from '@prisma/client';
/**
 * Prisma Client singleton instance
 *
 * Ensures only one instance is created and reused across the application
 */
declare let prisma: PrismaClient;
declare global {
    var __prisma: PrismaClient | undefined;
}
/**
 * Gracefully disconnect on app termination
 */
export declare function disconnectDatabase(): Promise<void>;
export { prisma };
export * from '@prisma/client';
//# sourceMappingURL=index.d.ts.map