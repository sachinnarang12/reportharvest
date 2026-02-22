import { Router } from 'express';
import { authRouter } from './auth.routes';
import { portalRouter } from './portal.routes';
import { taskRouter } from './task.routes';
import { scheduleRouter } from './schedule.routes';

export const apiRouter = Router();

// Mount route modules
apiRouter.use('/auth', authRouter);
apiRouter.use('/portals', portalRouter);
apiRouter.use('/tasks', taskRouter);
apiRouter.use('/schedules', scheduleRouter);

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
    },
  });
});
