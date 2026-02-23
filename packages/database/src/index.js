"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
exports.disconnectDatabase = disconnectDatabase;
const client_1 = require("@prisma/client");
/**
 * Prisma Client singleton instance
 *
 * Ensures only one instance is created and reused across the application
 */
let prisma;
if (process.env.NODE_ENV === 'production') {
    exports.prisma = prisma = new client_1.PrismaClient({
        log: ['error'],
    });
}
else {
    // In development, use a global variable to preserve the client across hot reloads
    if (!global.__prisma) {
        global.__prisma = new client_1.PrismaClient({
            log: ['query', 'error', 'warn'],
        });
    }
    exports.prisma = prisma = global.__prisma;
}
/**
 * Gracefully disconnect on app termination
 */
async function disconnectDatabase() {
    await prisma.$disconnect();
}
// Handle shutdown gracefully
process.on('beforeExit', async () => {
    await disconnectDatabase();
});
__exportStar(require("@prisma/client"), exports);
//# sourceMappingURL=index.js.map