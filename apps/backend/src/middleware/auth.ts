import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@reportharvest/config';
import { UnauthorizedError, ForbiddenError } from '../types/errors';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  organizationId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * JWT authentication middleware
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('No token provided', 'AUTH_TOKEN_INVALID');
  }

  const token = authHeader.substring(7);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Token expired', 'AUTH_TOKEN_EXPIRED');
    }
    throw new UnauthorizedError('Invalid token', 'AUTH_TOKEN_INVALID');
  }
}

/**
 * Role-based authorization middleware
 */
export function authorize(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Not authenticated', 'AUTH_UNAUTHORIZED');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('Insufficient permissions', 'AUTH_FORBIDDEN');
    }

    next();
  };
}
