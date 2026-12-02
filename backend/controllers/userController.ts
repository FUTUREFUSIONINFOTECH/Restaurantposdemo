import type { NextFunction, Response } from 'express';
import { getClientIp, type AuthenticatedRequest } from '../middleware/auth.ts';
import { dataService } from '../services/dataService.ts';
import { getSocketIO } from '../sockets/socketServer.ts';
import {
  createUserSchema,
  resetPasswordSchema,
  toggleUserStatusSchema,
  updateUserSchema,
} from '../validators/schemas.ts';

export const userController = {
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const role = typeof req.query.role === 'string' ? req.query.role : undefined;
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      const users = await dataService.listUsers({ search, role, status });
      res.json({ users });
    } catch (err) {
      next(err);
    }
  },

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await dataService.findUserById(String(req.params.id));
      if (!user) {
        res.status(404).json({ error: 'Staff member not found.' });
        return;
      }
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const parsed = createUserSchema.parse(req.body);
      const user = await dataService.createUser(parsed, {
        id: req.user.userId,
        name: req.user.name,
        role: req.user.role,
        ipAddress: getClientIp(req),
      });

      getSocketIO()?.to(`admin:${req.user.hotelId}`).emit('staff:updated', { userId: user.id });
      res.status(201).json({ user });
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
      const parsed = updateUserSchema.parse(req.body);
      const user = await dataService.updateUser(String(req.params.id), parsed, {
        id: req.user.userId,
        name: req.user.name,
        role: req.user.role,
        ipAddress: getClientIp(req),
      });

      getSocketIO()?.to(`admin:${req.user.hotelId}`).emit('staff:updated', { userId: user.id });
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },

  async toggleStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const parsed = toggleUserStatusSchema.parse(req.body);
      const user = await dataService.toggleUserStatus(String(req.params.id), parsed.isActive, {
        id: req.user.userId,
        name: req.user.name,
        role: req.user.role,
        ipAddress: getClientIp(req),
      });

      getSocketIO()?.to(`admin:${req.user.hotelId}`).emit('staff:updated', { userId: user.id });
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },

  async resetPassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const parsed = resetPasswordSchema.parse(req.body);
      await dataService.resetUserPassword(String(req.params.id), parsed.newPassword, {
        id: req.user.userId,
        name: req.user.name,
        role: req.user.role,
        ipAddress: getClientIp(req),
      });

      res.json({ success: true, message: 'Staff password has been reset.' });
    } catch (err) {
      next(err);
    }
  },
};
