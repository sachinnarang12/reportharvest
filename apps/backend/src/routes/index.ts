import { Router } from 'express';
import { authRouter } from './auth.routes';
// Import other routers as they're created
// import { portalRouter } from './portal.routes';
// import { taskRouter } from './task.routes';

export const apiRouter = Router();

// Mount route modules
apiRouter.use('/auth', authRouter);
// apiRouter.use('/portals', portalRouter);
// apiRouter.use('/tasks', taskRouter);

// API root
apiRouter.get('/', (req, res) => {
  res.json({
    message: 'ReportHarvest API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      portals: '/api/portals',
      tasks: '/api/tasks',
      schedules: '/api/schedules',
      runs: '/api/runs',
      files: '/api/files',
      notifications: '/api/notifications',
      admin: '/api/admin',
    },
  });
});
