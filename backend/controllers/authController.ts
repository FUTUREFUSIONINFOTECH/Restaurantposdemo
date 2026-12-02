import bcrypt from 'bcryptjs';
import type { NextFunction, Request, Response } from 'express';
import { getClientIp, type AuthenticatedRequest } from '../middleware/auth.ts';
import { dataService } from '../services/dataService.ts';
import { getSocketIO } from '../sockets/socketServer.ts';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  type TokenPayload,
} from '../utils/jwt.ts';
import {
  bootstrapSchema,
  changePasswordSchema,
  loginSchema,
} from '../validators/schemas.ts';

const REFRESH_COOKIE_NAME = 'hms_refresh_token';

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/api/auth',
  });
}

function buildPayload(user: {
  id: string;
  hotelId: string;
  role: TokenPayload['role'];
  email: string;
  name: string;
  departmentId: string | null;
}): TokenPayload {
  return {
    userId: user.id,
    hotelId: user.hotelId,
    role: user.role,
    email: user.email,
    name: user.name,
    departmentId: user.departmentId,
  };
}

export const authController = {
  async bootstrapStatus(_req: Request, res: Response, next: NextFunction) {
    try {
      const initialized = await dataService.isSystemInitialized();
      res.json({ initialized });
    } catch (err) {
      next(err);
    }
  },

  async bootstrap(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = bootstrapSchema.parse(req.body);
      const ipAddress = getClientIp(req);
      const userAgent = String(req.headers['user-agent'] || 'unknown');

      const { user, settings } = await dataService.bootstrapAdmin({
        ...parsed,
        ipAddress,
        userAgent,
      });

      const payload = buildPayload(user);
      const accessToken = signAccessToken(payload);
      const refreshToken = signRefreshToken(payload);
      setRefreshCookie(res, refreshToken);

      res.status(201).json({
        accessToken,
        user,
        settings,
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = loginSchema.parse(req.body);
      const found = await dataService.findUserAuthByEmail(parsed.email);

      if (!found) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      if (!found.user.isActive) {
        res.status(403).json({
          error: 'This staff account is currently disabled. Contact your administrator.',
        });
        return;
      }

      const passwordMatches = await bcrypt.compare(parsed.password, found.passwordHash);
      if (!passwordMatches) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const ipAddress = getClientIp(req);
      const userAgent = String(req.headers['user-agent'] || 'unknown');
      const updatedUser = await dataService.recordLoginSuccess(found.user.id, {
        ipAddress,
        userAgent,
      });

      const activeUser = updatedUser || found.user;
      const payload = buildPayload(activeUser);
      const accessToken = signAccessToken(payload);
      const refreshToken = signRefreshToken(payload);
      setRefreshCookie(res, refreshToken);

      getSocketIO()?.to(`admin:${activeUser.hotelId}`).emit('audit:event', {
        action: 'USER_LOGIN',
        actorName: activeUser.name,
        createdAt: new Date().toISOString(),
      });

      res.json({
        accessToken,
        user: activeUser,
      });
    } catch (err) {
      next(err);
    }
  },

  async refresh(req: Request, res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!token) {
      res.status(401).json({ error: 'No active session.' });
      return;
    }

    try {
      const decoded = verifyRefreshToken(token);
      const liveUser = await dataService.findUserById(decoded.userId);
      if (!liveUser || !liveUser.isActive) {
        clearRefreshCookie(res);
        res.status(401).json({ error: 'Session is no longer valid.' });
        return;
      }

      const payload = buildPayload(liveUser);
      const accessToken = signAccessToken(payload);
      const nextRefreshToken = signRefreshToken(payload);
      setRefreshCookie(res, nextRefreshToken);

      res.json({ accessToken, user: liveUser });
    } catch {
      clearRefreshCookie(res);
      res.status(401).json({ error: 'Expired refresh token.' });
    }
  },

  async logout(_req: Request, res: Response) {
    clearRefreshCookie(res);
    res.json({ success: true });
  },

  async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const user = await dataService.findUserById(req.user.userId);
      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },

  async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const parsed = changePasswordSchema.parse(req.body);
      await dataService.changeOwnPassword(
        req.user.userId,
        parsed.currentPassword,
        parsed.newPassword,
        getClientIp(req)
      );
      res.json({ success: true, message: 'Password updated successfully.' });
    } catch (err) {
      next(err);
    }
  },
};
