import { Role, Plan, TaskRunStatus, PortalCategory, NotificationType, AuditAction, StepType } from './enums';

/**
 * Base model with common fields
 */
export interface BaseModel {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Organization entity
 */
export interface Organization extends BaseModel {
  name: string;
  plan: Plan;
  planLimits: {
    maxPortals: number;
    maxTasks: number;
    maxTasksPerMonth: number;
    maxStorageBytes: number;
  };
  usageStats: {
    portalCount: number;
    taskCount: number;
    tasksThisMonth: number;
    storageUsedBytes: number;
  };
  settings: OrganizationSettings;
}

/**
 * Organization settings
 */
export interface OrganizationSettings {
  timezone: string;
  emailNotifications: boolean;
  webhookUrl?: string;
  retentionDays: number;
}

/**
 * User entity
 */
export interface User extends BaseModel {
  email: string;
  name: string;
  role: Role;
  organizationId: string;
  organization?: Organization;
  encryptionKeySalt: string; // Unique per user for key derivation
  isActive: boolean;
  lastLoginAt?: Date;
}

/**
 * Portal entity (credential vault)
 */
export interface Portal extends BaseModel {
  name: string;
  url: string;
  category: PortalCategory;
  description?: string;
  organizationId: string;
  organization?: Organization;

  // Encrypted credentials
  encryptedUsername: string;
  encryptedPassword: string;
  encryptedMfaSecret?: string;

  // Encryption metadata
  credentialsSalt: string; // Unique per portal
  credentialsIv: string;
  credentialsAuthTag: string;

  // Connection testing
  lastTestedAt?: Date;
  lastTestSuccess?: boolean;

  // Session management
  sessionCookies?: string; // Encrypted session cookies for reuse

  tasks?: Task[];
}

/**
 * Task entity
 */
export interface Task extends BaseModel {
  name: string;
  description?: string;
  organizationId: string;
  organization?: Organization;
  portalId: string;
  portal?: Portal;

  // Plain English instructions
  plainTextInstructions: string;

  // Structured steps (parsed by Claude)
  structuredSteps: TaskStep[];

  // Settings
  isActive: boolean;
  timeoutMinutes: number;
  retryAttempts: number;

  // Metadata
  createdById: string;
  createdBy?: User;

  runs?: TaskRun[];
  schedules?: Schedule[];
}

/**
 * Task step for automation
 */
export interface TaskStep {
  order: number;
  type: StepType;
  description: string;
  selector?: string;
  value?: string;
  waitForSelector?: string;
  waitTimeMs?: number;
  extractAs?: string;
  verifyCondition?: string;
}

/**
 * Schedule entity
 */
export interface Schedule extends BaseModel {
  name: string;
  taskId: string;
  task?: Task;
  organizationId: string;
  organization?: Organization;

  // Cron configuration
  cronExpression: string;
  timezone: string;

  // Status
  isActive: boolean;
  lastRunAt?: Date;
  nextRunAt?: Date;

  // Notification settings
  notifyOnSuccess: boolean;
  notifyOnFailure: boolean;
  notifyEmails: string[];
}

/**
 * Task run entity (execution history)
 */
export interface TaskRun extends BaseModel {
  taskId: string;
  task?: Task;
  organizationId: string;
  organization?: Organization;
  scheduleId?: string;
  schedule?: Schedule;

  // Execution details
  status: TaskRunStatus;
  startedAt?: Date;
  completedAt?: Date;
  durationMs?: number;

  // Results
  stepResults: StepResult[];
  errorMessage?: string;
  errorStack?: string;

  // Artifacts
  screenshots: Screenshot[];
  files?: File[];

  // Metadata
  triggeredBy: string; // 'manual' | 'schedule' | userId
  retryCount: number;
}

/**
 * Task step execution result
 */
export interface StepResult {
  step: TaskStep;
  status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
  executedAt: Date;
  durationMs: number;
  errorMessage?: string;
  extractedData?: any;
  screenshotUrl?: string;
}

/**
 * Screenshot entity
 */
export interface Screenshot {
  id: string;
  taskRunId: string;
  stepOrder: number;
  url: string;
  capturedAt: Date;
  description?: string;
}

/**
 * File entity (downloaded reports)
 */
export interface File extends BaseModel {
  name: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;

  // Storage
  storagePath: string;
  storageType: 'LOCAL' | 'S3';

  // Relationships
  organizationId: string;
  organization?: Organization;
  taskRunId?: string;
  taskRun?: TaskRun;
  uploadedById: string;
  uploadedBy?: User;

  // Metadata
  downloadUrl?: string;
  expiresAt?: Date;
}

/**
 * Notification entity
 */
export interface Notification extends BaseModel {
  userId: string;
  user?: User;
  organizationId: string;
  organization?: Organization;

  type: NotificationType;
  title: string;
  message: string;

  // Status
  isRead: boolean;
  readAt?: Date;

  // Linked entity
  relatedEntityType?: string;
  relatedEntityId?: string;

  // Metadata
  metadata?: Record<string, any>;
}

/**
 * Audit log entity
 */
export interface AuditLog extends BaseModel {
  organizationId: string;
  organization?: Organization;
  userId?: string;
  user?: User;

  action: AuditAction;
  entityType: string;
  entityId?: string;

  // Details
  description: string;
  metadata?: Record<string, any>;

  // Request context
  ipAddress?: string;
  userAgent?: string;
}

/**
 * System config entity
 */
export interface SystemConfig extends BaseModel {
  key: string;
  value: string;
  description?: string;
  isSecret: boolean;
}
