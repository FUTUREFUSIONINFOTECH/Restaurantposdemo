import type { NextFunction, Request, Response } from 'express';
import { dataService } from '../services/dataService.ts';
import { verifyAccessToken, type TokenPayload, type UserRole } from '../utils/jwt.ts';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = verifyAccessToken(token);
    const liveUser = await dataService.findUserById(decoded.userId);
    if (!liveUser || !liveUser.isActive) {
      res.status(401).json({ error: 'Account is disabled or no longer exists.' });
      return;
    }
    req.user = {
      userId: liveUser.id,
      hotelId: liveUser.hotelId,
      role: liveUser.role,
      email: liveUser.email,
      name: liveUser.name,
      departmentId: liveUser.departmentId,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired access token.' });
  }
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (req.user.role === 'SUPER_ADMIN' || allowedRoles.includes(req.user.role)) {
      next();
      return;
    }
    res.status(403).json({
      error: 'Insufficient permissions for this operation.',
    });
  };
}

export function verifyCookieCsrfOrigin(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host.split(',')[0].trim()) {
        res.status(403).json({ error: 'Cross-origin request rejected.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  }
  next();
}
