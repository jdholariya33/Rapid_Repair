import { Server as HttpServer } from 'http';
import { Server as SocketServer, Socket } from 'socket.io';
import { verifyAccessToken } from '../lib/jwt';
import { logger } from '../lib/logger';

let io: SocketServer;

export function initSocketServer(httpServer: HttpServer): SocketServer {
  io = new SocketServer(httpServer, {
    cors: {
      origin: (process.env.CORS_ORIGINS || '').split(','),
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Auth middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Missing token'));
    try {
      const payload = verifyAccessToken(token);
      (socket as any).user = payload;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user;
    logger.debug(`Socket connected: ${user.accountId} (${user.role})`);

    // Join personal room based on DB id (resolved from accountId)
    // For simplicity we use accountId as room — services emit to worker:<workerId> or user:<userId>
    // In production, resolve the profile id at connection time
    socket.join(`account:${user.accountId}`);

    if (user.role === 'WORKER') {
      socket.join(`worker:${user.accountId}`); // Simplified: using accountId as workerId key
    } else if (user.role === 'USER') {
      socket.join(`user:${user.accountId}`);
    }

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${user.accountId}`);
    });
  });

  logger.info('✅ Socket.io server initialized');
  return io;
}

export function getSocketServer(): SocketServer {
  if (!io) throw new Error('Socket server not initialized');
  return io;
}
