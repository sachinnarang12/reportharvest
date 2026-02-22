import { Worker } from 'bullmq';
import { env, QUEUES } from '@reportharvest/config';
import { logger } from './utils/logger';
import { taskExecutionProcessor } from './workers/taskExecution.worker';
import { schedulerProcessor } from './workers/scheduler.worker';

/**
 * Redis connection configuration
 */
const connection = {
  host: new URL(env.REDIS_URL).hostname,
  port: parseInt(new URL(env.REDIS_URL).port || '6379'),
};

/**
 * Task execution worker
 */
const taskExecutionWorker = new Worker(
  QUEUES.TASK_EXECUTION,
  taskExecutionProcessor,
  {
    connection,
    concurrency: env.QUEUE_CONCURRENCY,
    limiter: {
      max: 10,
      duration: 1000,
    },
  }
);

/**
 * Scheduler worker
 */
const schedulerWorker = new Worker(
  QUEUES.SCHEDULER,
  schedulerProcessor,
  {
    connection,
    concurrency: 1, // Sequential processing for scheduler
  }
);

// Event handlers
taskExecutionWorker.on('completed', (job) => {
  logger.info(`Task execution job ${job.id} completed`);
});

taskExecutionWorker.on('failed', (job, err) => {
  logger.error(`Task execution job ${job?.id} failed:`, err);
});

schedulerWorker.on('completed', (job) => {
  logger.info(`Scheduler job ${job.id} completed`);
});

schedulerWorker.on('failed', (job, err) => {
  logger.error(`Scheduler job ${job?.id} failed:`, err);
});

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Shutting down workers gracefully...');

  await Promise.all([
    taskExecutionWorker.close(),
    schedulerWorker.close(),
  ]);

  logger.info('Workers shut down successfully');
  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

logger.info('🚀 Worker service started');
logger.info(`📊 Task execution concurrency: ${env.QUEUE_CONCURRENCY}`);
logger.info(`🔗 Redis: ${env.REDIS_URL}`);
