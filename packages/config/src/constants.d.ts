/**
 * Application-wide constants
 */
export declare const PLAN_LIMITS: {
    readonly FREE: {
        readonly maxPortals: 3;
        readonly maxTasks: 10;
        readonly maxTasksPerMonth: 100;
        readonly maxStorageBytes: number;
    };
    readonly PRO: {
        readonly maxPortals: 20;
        readonly maxTasks: 100;
        readonly maxTasksPerMonth: 1000;
        readonly maxStorageBytes: number;
    };
    readonly ENTERPRISE: {
        readonly maxPortals: -1;
        readonly maxTasks: -1;
        readonly maxTasksPerMonth: -1;
        readonly maxStorageBytes: number;
    };
};
export declare const PASSWORD_MIN_LENGTH = 8;
export declare const PASSWORD_REQUIRE_UPPERCASE = true;
export declare const PASSWORD_REQUIRE_LOWERCASE = true;
export declare const PASSWORD_REQUIRE_NUMBER = true;
export declare const PASSWORD_REQUIRE_SPECIAL = true;
export declare const BCRYPT_ROUNDS = 12;
export declare const PBKDF2_ITERATIONS = 600000;
export declare const ACCESS_TOKEN_DURATION = "15m";
export declare const REFRESH_TOKEN_DURATION = "7d";
export declare const RESET_TOKEN_DURATION = "1h";
export declare const MAX_FILE_SIZE: number;
export declare const ALLOWED_FILE_TYPES: string[];
export declare const DEFAULT_TASK_TIMEOUT_MINUTES = 10;
export declare const DEFAULT_RETRY_ATTEMPTS = 3;
export declare const MAX_TASK_TIMEOUT_MINUTES = 60;
export declare const BROWSER_POOL_SIZE = 5;
export declare const BROWSER_TIMEOUT_MS = 30000;
export declare const SCREENSHOT_MAX_WIDTH = 1920;
export declare const SCREENSHOT_MAX_HEIGHT = 1080;
export declare const LOGIN_RATE_LIMIT: {
    windowMs: number;
    max: number;
};
export declare const API_RATE_LIMIT: {
    windowMs: number;
    max: number;
};
export declare const DEFAULT_PAGE_SIZE = 20;
export declare const MAX_PAGE_SIZE = 100;
export declare const DEFAULT_RETENTION_DAYS = 90;
export declare const MIN_RETENTION_DAYS = 30;
export declare const MAX_RETENTION_DAYS = 365;
export declare const QUEUES: {
    readonly TASK_EXECUTION: "task-execution";
    readonly EMAIL: "email";
    readonly SCHEDULER: "scheduler";
};
export declare const ERROR_CODES: {
    readonly AUTH_INVALID_CREDENTIALS: "AUTH_INVALID_CREDENTIALS";
    readonly AUTH_TOKEN_EXPIRED: "AUTH_TOKEN_EXPIRED";
    readonly AUTH_TOKEN_INVALID: "AUTH_TOKEN_INVALID";
    readonly AUTH_UNAUTHORIZED: "AUTH_UNAUTHORIZED";
    readonly AUTH_FORBIDDEN: "AUTH_FORBIDDEN";
    readonly VALIDATION_ERROR: "VALIDATION_ERROR";
    readonly INVALID_INPUT: "INVALID_INPUT";
    readonly RESOURCE_NOT_FOUND: "RESOURCE_NOT_FOUND";
    readonly RESOURCE_ALREADY_EXISTS: "RESOURCE_ALREADY_EXISTS";
    readonly PLAN_LIMIT_EXCEEDED: "PLAN_LIMIT_EXCEEDED";
    readonly PORTAL_CONNECTION_FAILED: "PORTAL_CONNECTION_FAILED";
    readonly PORTAL_CREDENTIALS_INVALID: "PORTAL_CREDENTIALS_INVALID";
    readonly TASK_EXECUTION_FAILED: "TASK_EXECUTION_FAILED";
    readonly TASK_TIMEOUT: "TASK_TIMEOUT";
    readonly TASK_CANCELLED: "TASK_CANCELLED";
    readonly INTERNAL_ERROR: "INTERNAL_ERROR";
    readonly SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE";
};
export declare const HTTP_STATUS: {
    readonly OK: 200;
    readonly CREATED: 201;
    readonly NO_CONTENT: 204;
    readonly BAD_REQUEST: 400;
    readonly UNAUTHORIZED: 401;
    readonly FORBIDDEN: 403;
    readonly NOT_FOUND: 404;
    readonly CONFLICT: 409;
    readonly UNPROCESSABLE_ENTITY: 422;
    readonly TOO_MANY_REQUESTS: 429;
    readonly INTERNAL_SERVER_ERROR: 500;
    readonly SERVICE_UNAVAILABLE: 503;
};
//# sourceMappingURL=constants.d.ts.map