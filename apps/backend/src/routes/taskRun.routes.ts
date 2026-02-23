import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '@reportharvest/database';
import { authenticate } from '../middleware/auth';
import { NotFoundError } from '../types/errors';
import { DEFAULT_PAGE_SIZE } from '@reportharvest/config';

export const taskRunRouter = Router();

taskRunRouter.use(authenticate);

// GET /api/task-runs/:id - Get a specific task run (execution)
taskRunRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const taskRun = await prisma.taskRun.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.user!.organizationId,
      },
      include: {
        task: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        schedule: {
          select: {
            id: true,
            name: true,
          },
        },
        files: {
          select: {
            id: true,
            name: true,
            mimeType: true,
            sizeBytes: true,
            downloadUrl: true,
            createdAt: true,
          },
        },
      },
    });

    if (!taskRun) {
      throw new NotFoundError('Task execution not found');
    }

    res.json({ success: true, data: taskRun });
  } catch (err) {
    next(err);
  }
});

// GET /api/task-runs?taskId=... - Get execution history for a task
taskRunRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || DEFAULT_PAGE_SIZE;
    const taskId = req.query.taskId as string;
    const skip = (page - 1) * limit;

    if (!taskId) {
      throw new Error('taskId query parameter is required');
    }

    // Verify task belongs to user's organization
    const task = await prisma.task.findFirst({
      where: { id: taskId, organizationId: req.user!.organizationId },
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    const [runs, total] = await Promise.all([
      prisma.taskRun.findMany({
        where: {
          taskId,
          organizationId: req.user!.organizationId,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          status: true,
          startedAt: true,
          completedAt: true,
          durationMs: true,
          errorMessage: true,
          triggeredBy: true,
          retryCount: true,
          createdAt: true,
          _count: { select: { files: true } },
        },
      }),
      prisma.taskRun.count({
        where: {
          taskId,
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

// POST /api/task-runs/:id/retry - Retry a failed task execution
taskRunRouter.post('/:id/retry', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const taskRun = await prisma.taskRun.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.user!.organizationId,
      },
    });

    if (!taskRun) {
      throw new NotFoundError('Task execution not found');
    }

    if (taskRun.status !== 'FAILED') {
      throw new Error('Can only retry failed task executions');
    }

    // Create a new task run for retry
    const newRun = await prisma.taskRun.create({
      data: {
        taskId: taskRun.taskId,
        organizationId: req.user!.organizationId,
        status: 'PENDING',
        triggeredBy: req.user!.userId,
        retryCount: taskRun.retryCount + 1,
      },
    });

    res.json({
      success: true,
      data: newRun,
      message: 'Task retry queued',
    });
  } catch (err) {
    next(err);
  }
});
