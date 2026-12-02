import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.ts';
import authRoutes from './authRoutes.ts';
import settingsRoutes from './settingsRoutes.ts';
import userRoutes from './userRoutes.ts';

const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: getDatabaseStatus(),
  });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/', settingsRoutes);

export default apiRouter;
