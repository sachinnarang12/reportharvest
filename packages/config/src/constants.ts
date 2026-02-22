/**
 * Application-wide constants
 */

// Plan limits
export const PLAN_LIMITS = {
  FREE: {
    maxPortals: 3,
    maxTasks: 10,
    maxTasksPerMonth: 100,
    maxStorageBytes: 1 * 1024 * 1024 * 1024, // 1 GB
  },
  PRO: {
    maxPortals: 20,
    maxTasks: 100,
    maxTasksPerMonth: 1000,
    maxStorageBytes: 10 * 1024 * 1024 * 1024, // 10 GB
  },
  ENTERPRISE: {
    maxPortals: -1, // Unlimited
    maxTasks: -1, // Unlimited
    maxTasksPerMonth: -1, // Unlimited
    maxStorageBytes: 100 * 1024 * 1024 * 1024, // 100 GB
  },
} as const;

// Password requirements
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REQUIRE_UPPERCASE = true;
export const PASSWORD_REQUIRE_LOWERCASE = true;
export const PASSWORD_REQUIRE_NUMBER = true;
export const PASSWORD_REQUIRE_SPECIAL = true;

// Bcrypt cost factor
export const BCRYPT_ROUNDS = 12;

// PBKDF2 iterations (OWASP recommendation)
export const PBKDF2_ITERATIONS = 600_000;

// Session durations
export const ACCESS_TOKEN_DURATION = '15m';
export const REFRESH_TOKEN_DURATION = '7d';
export const RESET_TOKEN_DURATION = '1h';

// File upload limits
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB
export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'application/zip',
  'image/png',
  'image/jpeg',
];

// Task execution defaults
export const DEFAULT_TASK_TIMEOUT_MINUTES = 10;
export const DEFAULT_RETRY_ATTEMPTS = 3;
export const MAX_TASK_TIMEOUT_MINUTES = 60;

// Browser automation
export const BROWSER_POOL_SIZE = 5;
export const BROWSER_TIMEOUT_MS = 30_000;
export const SCREENSHOT_MAX_WIDTH = 1920;
export const SCREENSHOT_MAX_HEIGHT = 1080;

// Rate limiting
export const LOGIN_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
};

export const API_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests
};

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Data retention
export const DEFAULT_RETENTION_DAYS = 90;
export const MIN_RETENTION_DAYS = 30;
export const MAX_RETENTION_DAYS = 365;

// BullMQ queue names
export const QUEUES = {
  TASK_EXECUTION: 'task-execution',
  EMAIL: 'email',
  SCHEDULER: 'scheduler',
} as const;

// Error codes
export const ERROR_CODES = {
  // Authentication
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_UNAUTHORIZED: 'AUTH_UNAUTHORIZED',
  AUTH_FORBIDDEN: 'AUTH_FORBIDDEN',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // Resources
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_ALREADY_EXISTS: 'RESOURCE_ALREADY_EXISTS',

  // Plan limits
  PLAN_LIMIT_EXCEEDED: 'PLAN_LIMIT_EXCEEDED',

  // Portal
  PORTAL_CONNECTION_FAILED: 'PORTAL_CONNECTION_FAILED',
  PORTAL_CREDENTIALS_INVALID: 'PORTAL_CREDENTIALS_INVALID',

  // Task
  TASK_EXECUTION_FAILED: 'TASK_EXECUTION_FAILED',
  TASK_TIMEOUT: 'TASK_TIMEOUT',
  TASK_CANCELLED: 'TASK_CANCELLED',

  // System
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;
