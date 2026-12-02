import type { NextFunction, Response } from 'express';
import { getDatabaseStatus } from '../config/db.ts';
import { getClientIp, type AuthenticatedRequest } from '../middleware/auth.ts';
import { dataService } from '../services/dataService.ts';
import { updateSettingsSchema } from '../validators/schemas.ts';

export const settingsController = {
  async get(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const [settings, departments, categories] = await Promise.all([
        dataService.getSettings(),
        dataService.listKitchenDepartments(),
        dataService.listCategories(),
      ]);
      res.json({
        settings,
        departments,
        categories,
        database: getDatabaseStatus(),
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const parsed = updateSettingsSchema.parse(req.body);
      const settings = await dataService.updateSettings(parsed, {
        id: req.user.userId,
        name: req.user.name,
        role: req.user.role,
        ipAddress: getClientIp(req),
      });
      res.json({ settings });
    } catch (err) {
      next(err);
    }
  },

  async listAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const action = typeof req.query.action === 'string' ? req.query.action : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : 100;
      const logs = await dataService.listAuditLogs({ action, search, limit });
      res.json({ logs });
    } catch (err) {
      next(err);
    }
  },

  async dashboardSummary(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const summary = await dataService.getDashboardSummary();
      res.json({
        summary,
        database: getDatabaseStatus(),
      });
    } catch (err) {
      next(err);
    }
  },
};
