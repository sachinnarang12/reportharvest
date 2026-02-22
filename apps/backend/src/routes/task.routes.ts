import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '@reportharvest/database';
import { Queue } from 'bullmq';
import { authenticate } from '../middleware/auth';
import { NotFoundError, BadRequestError } from '../types/errors';
import { env, DEFAULT_PAGE_SIZE, QUEUES } from '@reportharvest/config';

export const taskRouter = Router();

taskRouter.use(authenticate);

const redisConnection = {
  host: new URL(env.REDIS_URL).hostname,
  port: parseInt(new URL(env.REDIS_URL).port || '6379'),
};

const taskQueue = new Queue(QUEUES.TASK_EXECUTION, { connection: redisConnection });

const createTaskSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  portalId: z.string().min(1),
  plainTextInstructions: z.string().min(1),
  structuredSteps: z.array(z.object({
    order: z.number(),
    type: z.enum(['NAVIGATE', 'CLICK', 'TYPE', 'SELECT', 'WAIT', 'SCREENSHOT', 'EXTRACT', 'DOWNLOAD', 'UPLOAD', 'VERIFY']),
    description: z.string(),
    selector: z.string().optional(),
    value: z.string().optional(),
    waitForSelector: z.string().optional(),
    waitTimeMs: z.number().optional(),
    extractAs: z.string().optional(),
    verifyCondition: z.string().optional(),
  })).optional().default([]),
  timeoutMinutes: z.number().min(1).max(60).optional().default(10),
  retryAttempts: z.number().min(0).max(5).optional().default(3),
});

const updateTaskSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  plainTextInstructions: z.string().optional(),
  structuredSteps: z.array(z.any()).optional(),
  isActive: z.boolean().optional(),
  timeoutMinutes: z.number().min(1).max(60).optional(),
  retryAttempts: z.number().min(0).max(5).optional(),
});

// GET /api/tasks
taskRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || DEFAULT_PAGE_SIZE;
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where: { organizationId: req.user!.organizationId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          portal: { select: { id: true, name: true, url: true } },
          _count: { select: { runs: true, schedules: true } },
        },
      }),
      prisma.task.count({ where: { organizationId: req.user!.organizationId } }),
    ]);

    res.json({
      success: true,
      data: tasks,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/:id
taskRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: {
        portal: { select: { id: true, name: true, url: true } },
        runs: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            status: true,
            startedAt: true,
            completedAt: true,
            durationMs: true,
            errorMessage: true,
            createdAt: true,
          },
        },
        schedules: {
          select: {
            id: true,
            name: true,
            cronExpression: true,
            isActive: true,
            nextRunAt: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks
taskRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createTaskSchema.parse(req.body);

    // Verify portal belongs to same organization
    const portal = await prisma.portal.findFirst({
      where: { id: body.portalId, organizationId: req.user!.organizationId },
    });

    if (!portal) {
      throw new BadRequestError('Portal not found');
    }

    const task = await prisma.task.create({
      data: {
        name: body.name,
        description: body.description,
        portalId: body.portalId,
        plainTextInstructions: body.plainTextInstructions,
        structuredSteps: body.structuredSteps,
        timeoutMinutes: body.timeoutMinutes,
        retryAttempts: body.retryAttempts,
        organizationId: req.user!.organizationId,
        createdById: req.user!.userId,
      },
      include: {
        portal: { select: { id: true, name: true, url: true } },
      },
    });

    await prisma.organization.update({
      where: { id: req.user!.organizationId },
      data: { taskCount: { increment: 1 } },
    });

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

// PUT /api/tasks/:id
taskRouter.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = updateTaskSchema.parse(req.body);

    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
    });

    if (!existing) {
      throw new NotFoundError('Task not found');
    }

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: body,
      include: {
        portal: { select: { id: true, name: true, url: true } },
      },
    });

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id
taskRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
    });

    if (!existing) {
      throw new NotFoundError('Task not found');
    }

    await prisma.task.delete({ where: { id: req.params.id } });

    await prisma.organization.update({
      where: { id: req.user!.organizationId },
      data: { taskCount: { decrement: 1 } },
    });

    res.json({ success: true, data: { message: 'Task deleted' } });
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks/:id/execute - Trigger manual task execution
taskRouter.post('/:id/execute', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: { portal: true },
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    if (!task.isActive) {
      throw new BadRequestError('Task is not active');
    }

    // Create task run record
    const taskRun = await prisma.taskRun.create({
      data: {
        taskId: task.id,
        organizationId: req.user!.organizationId,
        status: 'PENDING',
        triggeredBy: req.user!.userId,
      },
    });

    // Enqueue job for worker
    await taskQueue.add('execute-task', {
      taskRunId: taskRun.id,
      taskId: task.id,
      portalId: task.portalId,
      organizationId: req.user!.organizationId,
    });

    res.status(201).json({
      success: true,
      data: {
        taskRunId: taskRun.id,
        status: taskRun.status,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/:id/runs - Get task execution history
taskRouter.get('/:id/runs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || DEFAULT_PAGE_SIZE;
    const skip = (page - 1) * limit;

    const [runs, total] = await Promise.all([
      prisma.taskRun.findMany({
        where: {
          taskId: req.params.id,
          organizationId: req.user!.organizationId,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.taskRun.count({
        where: {
          taskId: req.params.id,
          organizationId: req.user!.organizationId,
        },
      }),
    ]);

    res.json({
      success: true,
      data: runs,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});
