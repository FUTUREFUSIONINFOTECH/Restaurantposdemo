import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';

export type UserRole =
  | 'SUPER_ADMIN'
  | 'HOTEL_ADMIN'
  | 'RECEPTION'
  | 'WAITER'
  | 'KITCHEN'
  | 'DELIVERY';

export interface TokenPayload {
  userId: string;
  hotelId: string;
  role: UserRole;
  email: string;
  name: string;
  departmentId?: string | null;
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '15m',
    issuer: 'grandeur-hms',
  });
}

export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
    issuer: 'grandeur-hms',
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.JWT_SECRET, {
    issuer: 'grandeur-hms',
  }) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    issuer: 'grandeur-hms',
  }) as TokenPayload;
}
