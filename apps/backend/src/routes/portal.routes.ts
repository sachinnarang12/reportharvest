import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '@reportharvest/database';
import { authenticate } from '../middleware/auth';
import { NotFoundError } from '../types/errors';
import { DEFAULT_PAGE_SIZE } from '@reportharvest/config';

export const portalRouter = Router();

// All portal routes require authentication
portalRouter.use(authenticate);

const createPortalSchema = z.object({
  name: z.string().min(1),
  url: z.string().url(),
  category: z.enum(['ANALYTICS', 'ADVERTISING', 'ECOMMERCE', 'FINANCE', 'HR', 'LOGISTICS', 'SOCIAL_MEDIA', 'OTHER']),
  description: z.string().optional(),
  encryptedUsername: z.string().min(1),
  encryptedPassword: z.string().min(1),
  encryptedMfaSecret: z.string().optional(),
  credentialsSalt: z.string().min(1),
  credentialsIv: z.string().min(1),
  credentialsAuthTag: z.string().min(1),
});

const updatePortalSchema = z.object({
  name: z.string().min(1).optional(),
  url: z.string().url().optional(),
  category: z.enum(['ANALYTICS', 'ADVERTISING', 'ECOMMERCE', 'FINANCE', 'HR', 'LOGISTICS', 'SOCIAL_MEDIA', 'OTHER']).optional(),
  description: z.string().optional(),
  encryptedUsername: z.string().optional(),
  encryptedPassword: z.string().optional(),
  encryptedMfaSecret: z.string().optional(),
  credentialsSalt: z.string().optional(),
  credentialsIv: z.string().optional(),
  credentialsAuthTag: z.string().optional(),
});

// GET /api/portals
portalRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || DEFAULT_PAGE_SIZE;
    const skip = (page - 1) * limit;

    const [portals, total] = await Promise.all([
      prisma.portal.findMany({
        where: { organizationId: req.user!.organizationId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          url: true,
          category: true,
          description: true,
          lastTestedAt: true,
          lastTestSuccess: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { tasks: true } },
        },
      }),
      prisma.portal.count({ where: { organizationId: req.user!.organizationId } }),
    ]);

    res.json({
      success: true,
      data: portals,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/portals/:id
portalRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const portal = await prisma.portal.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: { tasks: { select: { id: true, name: true, isActive: true } } },
    });

    if (!portal) {
      throw new NotFoundError('Portal not found');
    }

    res.json({ success: true, data: portal });
  } catch (err) {
    next(err);
  }
});

// POST /api/portals
portalRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createPortalSchema.parse(req.body);

    const portal = await prisma.portal.create({
      data: {
        ...body,
        organizationId: req.user!.organizationId,
      },
    });

    // Increment portal count
    await prisma.organization.update({
      where: { id: req.user!.organizationId },
      data: { portalCount: { increment: 1 } },
    });

    res.status(201).json({ success: true, data: portal });
  } catch (err) {
    next(err);
  }
});

// PUT /api/portals/:id
portalRouter.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = updatePortalSchema.parse(req.body);

    const existing = await prisma.portal.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
    });

    if (!existing) {
      throw new NotFoundError('Portal not found');
    }

    const portal = await prisma.portal.update({
      where: { id: req.params.id },
      data: body,
    });

    res.json({ success: true, data: portal });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/portals/:id
portalRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.portal.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
    });

    if (!existing) {
      throw new NotFoundError('Portal not found');
    }

    await prisma.portal.delete({ where: { id: req.params.id } });

    await prisma.organization.update({
      where: { id: req.user!.organizationId },
      data: { portalCount: { decrement: 1 } },
    });

    res.json({ success: true, data: { message: 'Portal deleted' } });
  } catch (err) {
    next(err);
  }
});
