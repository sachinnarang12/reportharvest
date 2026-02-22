import { User, Portal, Task, Schedule, TaskRun, File, Notification } from './models';
import { Role, Plan, PortalCategory, TaskStep } from './';

/**
 * Common API response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ApiMeta;
}

/**
 * API error structure
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

/**
 * API metadata (pagination, etc.)
 */
export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

/**
 * Pagination query parameters
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ==================== AUTH ====================

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  organizationName: string;
}

export interface RegisterResponse {
  user: Omit<User, 'encryptionKeySalt'>;
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: Omit<User, 'encryptionKeySalt'>;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// ==================== PORTALS ====================

export interface CreatePortalRequest {
  name: string;
  url: string;
  category: PortalCategory;
  description?: string;

  // Encrypted credentials (client-side encryption)
  encryptedUsername: string;
  encryptedPassword: string;
  encryptedMfaSecret?: string;

  // Encryption metadata
  credentialsSalt: string;
  credentialsIv: string;
  credentialsAuthTag: string;
}

export interface UpdatePortalRequest {
  name?: string;
  url?: string;
  category?: PortalCategory;
  description?: string;

  // Optional credential update
  encryptedUsername?: string;
  encryptedPassword?: string;
  encryptedMfaSecret?: string;

  // Encryption metadata (required if updating credentials)
  credentialsSalt?: string;
  credentialsIv?: string;
  credentialsAuthTag?: string;
}

export interface TestPortalConnectionRequest {
  portalId: string;
  userPassword: string; // For decrypting credentials
}

export interface TestPortalConnectionResponse {
  success: boolean;
  message: string;
  testedAt: Date;
}

export interface ListPortalsResponse {
  portals: Portal[];
  meta: ApiMeta;
}

// ==================== TASKS ====================

export interface CreateTaskRequest {
  name: string;
  description?: string;
  portalId: string;
  plainTextInstructions: string;
  timeoutMinutes?: number;
  retryAttempts?: number;
}

export interface UpdateTaskRequest {
  name?: string;
  description?: string;
  plainTextInstructions?: string;
  structuredSteps?: TaskStep[];
  isActive?: boolean;
  timeoutMinutes?: number;
  retryAttempts?: number;
}

export interface ParseTaskRequest {
  plainTextInstructions: string;
  portalUrl: string;
}

export interface ParseTaskResponse {
  structuredSteps: TaskStep[];
  confidence: number;
  warnings?: string[];
}

export interface ExecuteTaskRequest {
  taskId: string;
  userPassword: string; // For decrypting portal credentials
}

export interface ExecuteTaskResponse {
  taskRunId: string;
  status: string;
}

export interface ListTasksResponse {
  tasks: Task[];
  meta: ApiMeta;
}

// ==================== SCHEDULES ====================

export interface CreateScheduleRequest {
  name: string;
  taskId: string;
  cronExpression: string;
  timezone: string;
  notifyOnSuccess?: boolean;
  notifyOnFailure?: boolean;
  notifyEmails?: string[];
}

export interface UpdateScheduleRequest {
  name?: string;
  cronExpression?: string;
  timezone?: string;
  isActive?: boolean;
  notifyOnSuccess?: boolean;
  notifyOnFailure?: boolean;
  notifyEmails?: string[];
}

export interface ListSchedulesResponse {
  schedules: Schedule[];
  meta: ApiMeta;
}

// ==================== TASK RUNS ====================

export interface ListTaskRunsParams extends PaginationParams {
  taskId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export interface ListTaskRunsResponse {
  runs: TaskRun[];
  meta: ApiMeta;
}

export interface CancelTaskRunRequest {
  runId: string;
}

export interface RetryTaskRunRequest {
  runId: string;
  userPassword: string;
}

// ==================== FILES ====================

export interface UploadFileRequest {
  file: Blob;
  taskRunId?: string;
}

export interface ListFilesParams extends PaginationParams {
  taskRunId?: string;
}

export interface ListFilesResponse {
  files: File[];
  meta: ApiMeta;
}

// ==================== NOTIFICATIONS ====================

export interface ListNotificationsParams extends PaginationParams {
  isRead?: boolean;
}

export interface ListNotificationsResponse {
  notifications: Notification[];
  meta: ApiMeta;
}

export interface MarkNotificationReadRequest {
  notificationId: string;
}

export interface MarkAllNotificationsReadRequest {
  // Empty - marks all as read
}

// ==================== USER & SETTINGS ====================

export interface UpdateUserRequest {
  name?: string;
  email?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateOrganizationSettingsRequest {
  timezone?: string;
  emailNotifications?: boolean;
  webhookUrl?: string;
  retentionDays?: number;
}

// ==================== ADMIN ====================

export interface ListUsersResponse {
  users: User[];
  meta: ApiMeta;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  role: Role;
  temporaryPassword: string;
}

export interface UpdateUserRoleRequest {
  userId: string;
  role: Role;
}

export interface DeactivateUserRequest {
  userId: string;
}

export interface ListAuditLogsParams extends PaginationParams {
  action?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

export interface SystemHealthResponse {
  status: 'healthy' | 'degraded' | 'down';
  version: string;
  uptime: number;
  services: {
    database: ServiceStatus;
    redis: ServiceStatus;
    worker: ServiceStatus;
  };
  metrics: {
    totalUsers: number;
    totalOrganizations: number;
    totalTasks: number;
    totalRunsToday: number;
    activeSchedules: number;
  };
}

export interface ServiceStatus {
  status: 'up' | 'down';
  latencyMs?: number;
  message?: string;
}

// ==================== WEBSOCKET ====================

export interface WebSocketMessage {
  type: 'TASK_RUN_UPDATE' | 'NOTIFICATION' | 'SYSTEM_ALERT';
  payload: any;
}

export interface TaskRunUpdateMessage {
  taskRunId: string;
  status: string;
  progress: number;
  currentStep?: string;
}
