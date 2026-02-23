import { z } from 'zod';
/**
 * Environment configuration schema with Zod validation
 */
declare const envSchema: z.ZodObject<{
    NODE_ENV: z.ZodDefault<z.ZodEnum<["development", "production", "test"]>>;
    PORT: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    FRONTEND_URL: z.ZodDefault<z.ZodString>;
    BACKEND_URL: z.ZodDefault<z.ZodString>;
    DATABASE_URL: z.ZodString;
    REDIS_URL: z.ZodString;
    JWT_SECRET: z.ZodString;
    JWT_REFRESH_SECRET: z.ZodString;
    SESSION_SECRET: z.ZodString;
    JWT_EXPIRES_IN: z.ZodDefault<z.ZodString>;
    JWT_REFRESH_EXPIRES_IN: z.ZodDefault<z.ZodString>;
    ENCRYPTION_MASTER_SALT: z.ZodString;
    CLAUDE_API_KEY: z.ZodDefault<z.ZodString>;
    CLAUDE_MODEL: z.ZodDefault<z.ZodString>;
    CLAUDE_MAX_TOKENS: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    CLAUDE_TIMEOUT_MS: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    SMTP_HOST: z.ZodDefault<z.ZodString>;
    SMTP_PORT: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    SMTP_SECURE: z.ZodDefault<z.ZodEffects<z.ZodString, boolean, string>>;
    SMTP_USER: z.ZodDefault<z.ZodString>;
    SMTP_PASS: z.ZodDefault<z.ZodString>;
    EMAIL_FROM: z.ZodDefault<z.ZodString>;
    STORAGE_TYPE: z.ZodDefault<z.ZodEnum<["local", "s3"]>>;
    STORAGE_PATH: z.ZodDefault<z.ZodString>;
    AWS_ACCESS_KEY_ID: z.ZodOptional<z.ZodString>;
    AWS_SECRET_ACCESS_KEY: z.ZodOptional<z.ZodString>;
    AWS_REGION: z.ZodOptional<z.ZodString>;
    AWS_S3_BUCKET: z.ZodOptional<z.ZodString>;
    PLAYWRIGHT_BROWSER_COUNT: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    PLAYWRIGHT_HEADLESS: z.ZodDefault<z.ZodEffects<z.ZodString, boolean, string>>;
    PLAYWRIGHT_TIMEOUT_MS: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    RATE_LIMIT_WINDOW_MS: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    RATE_LIMIT_MAX_REQUESTS: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<["debug", "info", "warn", "error"]>>;
    CORS_ORIGIN: z.ZodDefault<z.ZodString>;
    QUEUE_CONCURRENCY: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    NODE_ENV: "development" | "production" | "test";
    PORT: number;
    FRONTEND_URL: string;
    BACKEND_URL: string;
    DATABASE_URL: string;
    REDIS_URL: string;
    JWT_SECRET: string;
    JWT_REFRESH_SECRET: string;
    SESSION_SECRET: string;
    JWT_EXPIRES_IN: string;
    JWT_REFRESH_EXPIRES_IN: string;
    ENCRYPTION_MASTER_SALT: string;
    CLAUDE_API_KEY: string;
    CLAUDE_MODEL: string;
    CLAUDE_MAX_TOKENS: number;
    CLAUDE_TIMEOUT_MS: number;
    SMTP_HOST: string;
    SMTP_PORT: number;
    SMTP_SECURE: boolean;
    SMTP_USER: string;
    SMTP_PASS: string;
    EMAIL_FROM: string;
    STORAGE_TYPE: "local" | "s3";
    STORAGE_PATH: string;
    PLAYWRIGHT_BROWSER_COUNT: number;
    PLAYWRIGHT_HEADLESS: boolean;
    PLAYWRIGHT_TIMEOUT_MS: number;
    RATE_LIMIT_WINDOW_MS: number;
    RATE_LIMIT_MAX_REQUESTS: number;
    LOG_LEVEL: "debug" | "info" | "warn" | "error";
    CORS_ORIGIN: string;
    QUEUE_CONCURRENCY: number;
    AWS_ACCESS_KEY_ID?: string | undefined;
    AWS_SECRET_ACCESS_KEY?: string | undefined;
    AWS_REGION?: string | undefined;
    AWS_S3_BUCKET?: string | undefined;
}, {
    DATABASE_URL: string;
    REDIS_URL: string;
    JWT_SECRET: string;
    JWT_REFRESH_SECRET: string;
    SESSION_SECRET: string;
    ENCRYPTION_MASTER_SALT: string;
    NODE_ENV?: "development" | "production" | "test" | undefined;
    PORT?: string | undefined;
    FRONTEND_URL?: string | undefined;
    BACKEND_URL?: string | undefined;
    JWT_EXPIRES_IN?: string | undefined;
    JWT_REFRESH_EXPIRES_IN?: string | undefined;
    CLAUDE_API_KEY?: string | undefined;
    CLAUDE_MODEL?: string | undefined;
    CLAUDE_MAX_TOKENS?: string | undefined;
    CLAUDE_TIMEOUT_MS?: string | undefined;
    SMTP_HOST?: string | undefined;
    SMTP_PORT?: string | undefined;
    SMTP_SECURE?: string | undefined;
    SMTP_USER?: string | undefined;
    SMTP_PASS?: string | undefined;
    EMAIL_FROM?: string | undefined;
    STORAGE_TYPE?: "local" | "s3" | undefined;
    STORAGE_PATH?: string | undefined;
    AWS_ACCESS_KEY_ID?: string | undefined;
    AWS_SECRET_ACCESS_KEY?: string | undefined;
    AWS_REGION?: string | undefined;
    AWS_S3_BUCKET?: string | undefined;
    PLAYWRIGHT_BROWSER_COUNT?: string | undefined;
    PLAYWRIGHT_HEADLESS?: string | undefined;
    PLAYWRIGHT_TIMEOUT_MS?: string | undefined;
    RATE_LIMIT_WINDOW_MS?: string | undefined;
    RATE_LIMIT_MAX_REQUESTS?: string | undefined;
    LOG_LEVEL?: "debug" | "info" | "warn" | "error" | undefined;
    CORS_ORIGIN?: string | undefined;
    QUEUE_CONCURRENCY?: string | undefined;
}>;
/**
 * Validated environment configuration
 */
export type Env = z.infer<typeof envSchema>;
/**
 * Validated environment configuration singleton
 */
export declare const env: {
    NODE_ENV: "development" | "production" | "test";
    PORT: number;
    FRONTEND_URL: string;
    BACKEND_URL: string;
    DATABASE_URL: string;
    REDIS_URL: string;
    JWT_SECRET: string;
    JWT_REFRESH_SECRET: string;
    SESSION_SECRET: string;
    JWT_EXPIRES_IN: string;
    JWT_REFRESH_EXPIRES_IN: string;
    ENCRYPTION_MASTER_SALT: string;
    CLAUDE_API_KEY: string;
    CLAUDE_MODEL: string;
    CLAUDE_MAX_TOKENS: number;
    CLAUDE_TIMEOUT_MS: number;
    SMTP_HOST: string;
    SMTP_PORT: number;
    SMTP_SECURE: boolean;
    SMTP_USER: string;
    SMTP_PASS: string;
    EMAIL_FROM: string;
    STORAGE_TYPE: "local" | "s3";
    STORAGE_PATH: string;
    PLAYWRIGHT_BROWSER_COUNT: number;
    PLAYWRIGHT_HEADLESS: boolean;
    PLAYWRIGHT_TIMEOUT_MS: number;
    RATE_LIMIT_WINDOW_MS: number;
    RATE_LIMIT_MAX_REQUESTS: number;
    LOG_LEVEL: "debug" | "info" | "warn" | "error";
    CORS_ORIGIN: string;
    QUEUE_CONCURRENCY: number;
    AWS_ACCESS_KEY_ID?: string | undefined;
    AWS_SECRET_ACCESS_KEY?: string | undefined;
    AWS_REGION?: string | undefined;
    AWS_S3_BUCKET?: string | undefined;
};
/**
 * Check if running in production
 */
export declare const isProd: boolean;
/**
 * Check if running in development
 */
export declare const isDev: boolean;
/**
 * Check if running in test
 */
export declare const isTest: boolean;
export {};
//# sourceMappingURL=env.d.ts.map