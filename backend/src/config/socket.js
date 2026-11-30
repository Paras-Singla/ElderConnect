import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { ENV } from './env.js';

let io = null;

export const initSocket = (server) => {
  const allowedOrigins = [
    ENV.CLIENT_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
  ];

  io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          allowedOrigins.includes(origin) ||
          origin.endsWith('.vercel.app') ||
          origin.includes('localhost') ||
          origin.includes('127.0.0.1') ||
          process.env.NODE_ENV !== 'production'
        ) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  // JWT Authentication middleware for Socket.IO connections
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization?.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.split(' ')[1]
          : null);

      if (token) {
        const decoded = jwt.verify(token, ENV.JWT_SECRET);
        socket.user = decoded;
      } else {
        socket.user = null;
      }
      next();
    } catch (err) {
      // Allow fallback connection without authenticated privileges
      socket.user = null;
      next();
    }
  });

  io.on('connection', (socket) => {
    // Join room for user's own ID (verified against JWT if available)
    socket.on('join_user', (userId) => {
      const targetId = socket.user?.id || userId;
      if (targetId) {
        socket.join(`user:${targetId}`);
      }
    });

    // Join room for user's role (verified against JWT if available)
    socket.on('join_role', (role) => {
      const targetRole = socket.user?.role || role;
      if (targetRole) {
        socket.join(`role:${targetRole}`);
      }
    });

    // Join group chat room
    socket.on('join_group', (groupId) => {
      if (groupId) socket.join(`group:${groupId}`);
    });

    // Leave group chat room
    socket.on('leave_group', (groupId) => {
      if (groupId) socket.leave(`group:${groupId}`);
    });

    socket.on('disconnect', () => {});
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    // Return dummy no-op emitter if socket not yet initialized (e.g. during standalone tests)
    return {
      to: () => ({ emit: () => {} }),
      emit: () => {},
    };
  }
  return io;
};
