import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import cronParser from 'cron-parser';
import { prisma } from '@reportharvest/database';
import { authenticate } from '../middleware/auth';
import { NotFoundError, BadRequestError } from '../types/errors';
import { DEFAULT_PAGE_SIZE } from '@reportharvest/config';

export const scheduleRouter = Router();

scheduleRouter.use(authenticate);

const createScheduleSchema = z.object({
  name: z.string().min(1),
  taskId: z.string().min(1),
  cronExpression: z.string().min(1),
  timezone: z.string().default('UTC'),
  notifyOnSuccess: z.boolean().optional().default(false),
  notifyOnFailure: z.boolean().optional().default(true),
  notifyEmails: z.array(z.string().email()).optional().default([]),
});

const updateScheduleSchema = z.object({
  name: z.string().min(1).optional(),
  cronExpression: z.string().optional(),
  timezone: z.string().optional(),
  isActive: z.boolean().optional(),
  notifyOnSuccess: z.boolean().optional(),
  notifyOnFailure: z.boolean().optional(),
  notifyEmails: z.array(z.string().email()).optional(),
});

function getNextRunAt(cronExpression: string, timezone: string): Date {
  const interval = cronParser.parseExpression(cronExpression, {
    tz: timezone,
  });
  return interval.next().toDate();
}

// GET /api/schedules
scheduleRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || DEFAULT_PAGE_SIZE;
    const skip = (page - 1) * limit;

    const [schedules, total] = await Promise.all([
      prisma.schedule.findMany({
        where: { organizationId: req.user!.organizationId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          task: {
            select: { id: true, name: true, portal: { select: { name: true } } },
          },
        },
      }),
      prisma.schedule.count({ where: { organizationId: req.user!.organizationId } }),
    ]);

    res.json({
      success: true,
      data: schedules,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/schedules
scheduleRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createScheduleSchema.parse(req.body);

    // Validate cron expression
    try {
      cronParser.parseExpression(body.cronExpression);
    } catch {
      throw new BadRequestError('Invalid cron expression');
    }

    // Verify task belongs to same org
    const task = await prisma.task.findFirst({
      where: { id: body.taskId, organizationId: req.user!.organizationId },
    });

    if (!task) {
      throw new BadRequestError('Task not found');
    }

    const nextRunAt = getNextRunAt(body.cronExpression, body.timezone);

    const schedule = await prisma.schedule.create({
      data: {
        name: body.name,
        taskId: body.taskId,
        organizationId: req.user!.organizationId,
        cronExpression: body.cronExpression,
        timezone: body.timezone,
        notifyOnSuccess: body.notifyOnSuccess,
        notifyOnFailure: body.notifyOnFailure,
        notifyEmails: body.notifyEmails,
        nextRunAt,
      },
      include: {
        task: { select: { id: true, name: true } },
      },
    });

    res.status(201).json({ success: true, data: schedule });
  } catch (err) {
    next(err);
  }
});

// PUT /api/schedules/:id
scheduleRouter.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = updateScheduleSchema.parse(req.body);

    const existing = await prisma.schedule.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
    });

    if (!existing) {
      throw new NotFoundError('Schedule not found');
    }

    // If cron expression changed, validate and recalculate next run
    let nextRunAt = existing.nextRunAt;
    if (body.cronExpression) {
      try {
        cronParser.parseExpression(body.cronExpression);
      } catch {
        throw new BadRequestError('Invalid cron expression');
      }
      nextRunAt = getNextRunAt(body.cronExpression, body.timezone || existing.timezone);
    }

    const schedule = await prisma.schedule.update({
      where: { id: req.params.id },
      data: { ...body, nextRunAt },
      include: {
        task: { select: { id: true, name: true } },
      },
    });

    res.json({ success: true, data: schedule });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/schedules/:id
scheduleRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.schedule.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
    });

    if (!existing) {
      throw new NotFoundError('Schedule not found');
    }

    await prisma.schedule.delete({ where: { id: req.params.id } });

    res.json({ success: true, data: { message: 'Schedule deleted' } });
  } catch (err) {
    next(err);
  }
});
