"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTest = exports.isDev = exports.isProd = exports.env = void 0;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load .env file from workspace root
dotenv_1.default.config({ path: path_1.default.resolve(process.cwd(), '../../.env') });
dotenv_1.default.config(); // Also try loading from current directory
/**
 * Environment configuration schema with Zod validation
 */
const envSchema = zod_1.z.object({
    // Node environment
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    // Server
    PORT: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('4000'),
    FRONTEND_URL: zod_1.z.string().url().default('http://localhost:3000'),
    BACKEND_URL: zod_1.z.string().url().default('http://localhost:4000'),
    // Database
    DATABASE_URL: zod_1.z.string().min(1),
    // Redis
    REDIS_URL: zod_1.z.string().min(1),
    // Authentication
    JWT_SECRET: zod_1.z.string().min(32),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32),
    SESSION_SECRET: zod_1.z.string().min(32),
    JWT_EXPIRES_IN: zod_1.z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().default('7d'),
    // Encryption (CRITICAL)
    ENCRYPTION_MASTER_SALT: zod_1.z.string().min(64),
    // Claude API (optional - needed only for task execution)
    CLAUDE_API_KEY: zod_1.z.string().default(''),
    CLAUDE_MODEL: zod_1.z.string().default('claude-sonnet-4-20250514'),
    CLAUDE_MAX_TOKENS: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('4096'),
    CLAUDE_TIMEOUT_MS: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('60000'),
    // Email (SMTP) - optional in development
    SMTP_HOST: zod_1.z.string().default('smtp.gmail.com'),
    SMTP_PORT: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('587'),
    SMTP_SECURE: zod_1.z.string().transform((val) => val === 'true').default('false'),
    SMTP_USER: zod_1.z.string().default(''),
    SMTP_PASS: zod_1.z.string().default(''),
    EMAIL_FROM: zod_1.z.string().default('noreply@reportharvest.com'),
    // Storage
    STORAGE_TYPE: zod_1.z.enum(['local', 's3']).default('local'),
    STORAGE_PATH: zod_1.z.string().default('./storage'),
    // AWS S3 (optional, required if STORAGE_TYPE=s3)
    AWS_ACCESS_KEY_ID: zod_1.z.string().optional(),
    AWS_SECRET_ACCESS_KEY: zod_1.z.string().optional(),
    AWS_REGION: zod_1.z.string().optional(),
    AWS_S3_BUCKET: zod_1.z.string().optional(),
    // Playwright
    PLAYWRIGHT_BROWSER_COUNT: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('5'),
    PLAYWRIGHT_HEADLESS: zod_1.z.string().transform((val) => val === 'true').default('true'),
    PLAYWRIGHT_TIMEOUT_MS: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('30000'),
    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('900000'), // 15 min
    RATE_LIMIT_MAX_REQUESTS: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('100'),
    // Logging
    LOG_LEVEL: zod_1.z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    // CORS
    CORS_ORIGIN: zod_1.z.string().default('*'),
    // BullMQ
    QUEUE_CONCURRENCY: zod_1.z.string().transform(Number).pipe(zod_1.z.number().positive()).default('5'),
});
/**
 * Parse and validate environment variables
 */
function parseEnv() {
    try {
        return envSchema.parse(process.env);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            console.error('Environment validation failed:');
            console.error(error.errors.map((e) => `  - ${e.path.join('.')}: ${e.message}`).join('\n'));
            throw new Error('Invalid environment configuration');
        }
        throw error;
    }
}
/**
 * Validated environment configuration singleton
 */
exports.env = parseEnv();
/**
 * Check if running in production
 */
exports.isProd = exports.env.NODE_ENV === 'production';
/**
 * Check if running in development
 */
exports.isDev = exports.env.NODE_ENV === 'development';
/**
 * Check if running in test
 */
exports.isTest = exports.env.NODE_ENV === 'test';
//# sourceMappingURL=env.js.map