import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

// Load .env file from workspace root
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config(); // Also try loading from current directory

/**
 * Environment configuration schema with Zod validation
 */
const envSchema = z.object({
  // Node environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Server
  PORT: z.string().transform(Number).pipe(z.number().positive()).default('4000'),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  BACKEND_URL: z.string().url().default('http://localhost:4000'),

  // Database
  DATABASE_URL: z.string().min(1),

  // Redis
  REDIS_URL: z.string().min(1),

  // Authentication
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  SESSION_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // Encryption (CRITICAL)
  ENCRYPTION_MASTER_SALT: z.string().min(64),

  // Claude API (optional - needed only for task execution)
  CLAUDE_API_KEY: z.string().default(''),
  CLAUDE_MODEL: z.string().default('claude-sonnet-4-20250514'),
  CLAUDE_MAX_TOKENS: z.string().transform(Number).pipe(z.number().positive()).default('4096'),
  CLAUDE_TIMEOUT_MS: z.string().transform(Number).pipe(z.number().positive()).default('60000'),

  // Email (SMTP) - optional in development
  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.string().transform(Number).pipe(z.number().positive()).default('587'),
  SMTP_SECURE: z.string().transform((val) => val === 'true').default('false'),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  EMAIL_FROM: z.string().default('noreply@reportharvest.com'),

  // Storage
  STORAGE_TYPE: z.enum(['local', 's3']).default('local'),
  STORAGE_PATH: z.string().default('./storage'),

  // AWS S3 (optional, required if STORAGE_TYPE=s3)
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_REGION: z.string().optional(),
  AWS_S3_BUCKET: z.string().optional(),

  // Playwright
  PLAYWRIGHT_BROWSER_COUNT: z.string().transform(Number).pipe(z.number().positive()).default('5'),
  PLAYWRIGHT_HEADLESS: z.string().transform((val) => val === 'true').default('true'),
  PLAYWRIGHT_TIMEOUT_MS: z.string().transform(Number).pipe(z.number().positive()).default('30000'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).pipe(z.number().positive()).default('900000'), // 15 min
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).pipe(z.number().positive()).default('100'),

  // Logging
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // CORS
  CORS_ORIGIN: z.string().default('*'),

  // BullMQ
  QUEUE_CONCURRENCY: z.string().transform(Number).pipe(z.number().positive()).default('5'),
});

/**
 * Validated environment configuration
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Parse and validate environment variables
 */
function parseEnv(): Env {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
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
export const env = parseEnv();

/**
 * Check if running in production
 */
export const isProd = env.NODE_ENV === 'production';

/**
 * Check if running in development
 */
export const isDev = env.NODE_ENV === 'development';

/**
 * Check if running in test
 */
export const isTest = env.NODE_ENV === 'test';
