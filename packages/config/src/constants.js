"use strict";
/**
 * Application-wide constants
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.HTTP_STATUS = exports.ERROR_CODES = exports.QUEUES = exports.MAX_RETENTION_DAYS = exports.MIN_RETENTION_DAYS = exports.DEFAULT_RETENTION_DAYS = exports.MAX_PAGE_SIZE = exports.DEFAULT_PAGE_SIZE = exports.API_RATE_LIMIT = exports.LOGIN_RATE_LIMIT = exports.SCREENSHOT_MAX_HEIGHT = exports.SCREENSHOT_MAX_WIDTH = exports.BROWSER_TIMEOUT_MS = exports.BROWSER_POOL_SIZE = exports.MAX_TASK_TIMEOUT_MINUTES = exports.DEFAULT_RETRY_ATTEMPTS = exports.DEFAULT_TASK_TIMEOUT_MINUTES = exports.ALLOWED_FILE_TYPES = exports.MAX_FILE_SIZE = exports.RESET_TOKEN_DURATION = exports.REFRESH_TOKEN_DURATION = exports.ACCESS_TOKEN_DURATION = exports.PBKDF2_ITERATIONS = exports.BCRYPT_ROUNDS = exports.PASSWORD_REQUIRE_SPECIAL = exports.PASSWORD_REQUIRE_NUMBER = exports.PASSWORD_REQUIRE_LOWERCASE = exports.PASSWORD_REQUIRE_UPPERCASE = exports.PASSWORD_MIN_LENGTH = exports.PLAN_LIMITS = void 0;
// Plan limits
exports.PLAN_LIMITS = {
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
};
// Password requirements
exports.PASSWORD_MIN_LENGTH = 8;
exports.PASSWORD_REQUIRE_UPPERCASE = true;
exports.PASSWORD_REQUIRE_LOWERCASE = true;
exports.PASSWORD_REQUIRE_NUMBER = true;
exports.PASSWORD_REQUIRE_SPECIAL = true;
// Bcrypt cost factor
exports.BCRYPT_ROUNDS = 12;
// PBKDF2 iterations (OWASP recommendation)
exports.PBKDF2_ITERATIONS = 600_000;
// Session durations
exports.ACCESS_TOKEN_DURATION = '15m';
exports.REFRESH_TOKEN_DURATION = '7d';
exports.RESET_TOKEN_DURATION = '1h';
// File upload limits
exports.MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB
exports.ALLOWED_FILE_TYPES = [
    'application/pdf',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
    'application/zip',
    'image/png',
    'image/jpeg',
];
// Task execution defaults
exports.DEFAULT_TASK_TIMEOUT_MINUTES = 10;
exports.DEFAULT_RETRY_ATTEMPTS = 3;
exports.MAX_TASK_TIMEOUT_MINUTES = 60;
// Browser automation
exports.BROWSER_POOL_SIZE = 5;
exports.BROWSER_TIMEOUT_MS = 30_000;
exports.SCREENSHOT_MAX_WIDTH = 1920;
exports.SCREENSHOT_MAX_HEIGHT = 1080;
// Rate limiting
exports.LOGIN_RATE_LIMIT = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts
};
exports.API_RATE_LIMIT = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests
};
// Pagination
exports.DEFAULT_PAGE_SIZE = 20;
exports.MAX_PAGE_SIZE = 100;
// Data retention
exports.DEFAULT_RETENTION_DAYS = 90;
exports.MIN_RETENTION_DAYS = 30;
exports.MAX_RETENTION_DAYS = 365;
// BullMQ queue names
exports.QUEUES = {
    TASK_EXECUTION: 'task-execution',
    EMAIL: 'email',
    SCHEDULER: 'scheduler',
};
// Error codes
exports.ERROR_CODES = {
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
};
// HTTP status codes
exports.HTTP_STATUS = {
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
};
//# sourceMappingURL=constants.js.map