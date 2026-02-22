import { User } from '@reportharvest/types';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      organizationId?: string;
    }
  }
}

export {};
