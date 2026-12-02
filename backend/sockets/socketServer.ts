import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt.ts';
import { logger } from '../utils/logger.ts';

let io: SocketIOServer | null = null;

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    path: '/socket.io',
    cors: {
      origin: true,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ||
      (socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '');

    if (!token) {
      return next(new Error('Authentication required for real-time socket connection.'));
    }
    try {
      const payload = verifyAccessToken(token);
      socket.data.user = payload;
      return next();
    } catch {
      return next(new Error('Invalid or expired socket token.'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user;
    if (!user) {
      socket.disconnect();
      return;
    }

    socket.join(`hotel:${user.hotelId}`);
    if (user.role === 'SUPER_ADMIN' || user.role === 'HOTEL_ADMIN') {
      socket.join(`admin:${user.hotelId}`);
    }
    if (user.role === 'RECEPTION') {
      socket.join(`reception:${user.hotelId}`);
    }
    if (user.role === 'WAITER') {
      socket.join(`waiter:${user.userId}`);
    }
    if (user.role === 'KITCHEN' && user.departmentId) {
      socket.join(`kitchen:${user.departmentId}`);
    }

    logger.info(`Socket connected: ${user.email} (${user.role})`);

    socket.emit('system:connected', {
      hotelId: user.hotelId,
      role: user.role,
      connectedAt: new Date().toISOString(),
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${user.email} (${reason})`);
    });
  });

  return io;
}

export function getSocketIO(): SocketIOServer | null {
  return io;
}
