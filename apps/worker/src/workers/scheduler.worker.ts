import { Job, Queue } from 'bullmq';
import cronParser from 'cron-parser';
import { prisma } from '@reportharvest/database';
import { env, QUEUES } from '@reportharvest/config';
import { logger } from '../utils/logger';

export interface SchedulerJobData {
  type: 'check_schedules' | 'execute_schedule';
  scheduleId?: string;
}

const redisConnection = {
  host: new URL(env.REDIS_URL).hostname,
  port: parseInt(new URL(env.REDIS_URL).port || '6379'),
};

const taskQueue = new Queue(QUEUES.TASK_EXECUTION, { connection: redisConnection });

export async function schedulerProcessor(job: Job<SchedulerJobData>): Promise<void> {
  const { type, scheduleId } = job.data;

  logger.info(`Processing scheduler job:`, { type, scheduleId });

  try {
    if (type === 'check_schedules') {
      const now = new Date();

      // Fetch all active schedules that are due
      const schedules = await prisma.schedule.findMany({
        where: {
          isActive: true,
          nextRunAt: { lte: now },
        },
        include: {
          task: true,
        },
      });

      logger.info(`Found ${schedules.length} schedules due for execution`);

      for (const schedule of schedules) {
        if (!schedule.task.isActive) {
          logger.info(`Skipping inactive task for schedule ${schedule.id}`);
          continue;
        }

        // Create task run
        const taskRun = await prisma.taskRun.create({
          data: {
            taskId: schedule.taskId,
            organizationId: schedule.organizationId,
            scheduleId: schedule.id,
            status: 'PENDING',
            triggeredBy: 'schedule',
          },
        });

        // Enqueue task execution
        await taskQueue.add('execute-task', {
          taskRunId: taskRun.id,
          taskId: schedule.taskId,
          portalId: schedule.task.portalId,
          organizationId: schedule.organizationId,
        });

        // Calculate next run time
        const interval = cronParser.parseExpression(schedule.cronExpression, {
          tz: schedule.timezone,
        });
        const nextRunAt = interval.next().toDate();

        await prisma.schedule.update({
          where: { id: schedule.id },
          data: {
            lastRunAt: now,
            nextRunAt,
          },
        });

        logger.info(`Scheduled task ${schedule.taskId} for execution, next run at ${nextRunAt}`);
      }
    } else if (type === 'execute_schedule') {
      if (!scheduleId) {
        throw new Error('Schedule ID required for execute_schedule');
      }

      const schedule = await prisma.schedule.findUnique({
        where: { id: scheduleId },
        include: { task: true },
      });

      if (!schedule || !schedule.isActive) {
        logger.info(`Schedule ${scheduleId} not found or inactive`);
        return;
      }

      const taskRun = await prisma.taskRun.create({
        data: {
          taskId: schedule.taskId,
          organizationId: schedule.organizationId,
          scheduleId: schedule.id,
          status: 'PENDING',
          triggeredBy: 'schedule',
        },
      });

      await taskQueue.add('execute-task', {
        taskRunId: taskRun.id,
        taskId: schedule.taskId,
        portalId: schedule.task.portalId,
        organizationId: schedule.organizationId,
      });

      logger.info(`Executed schedule ${scheduleId}`);
    }
  } catch (error) {
    logger.error(`Scheduler job failed:`, { type, scheduleId, error });
    throw error;
  }
}
