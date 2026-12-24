import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { envConfig } from './config/env.config.js';
import User from './models/user.model.js';

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: envConfig.CLIENT_URL, credentials: true },
  });

  // Runs once for every new connection: only logged-in users may connect
  io.use(async (socket, next) => {
    try {
      const { id } = jwt.verify(socket.handshake.auth.token, envConfig.JWT_SECRET);
      const user = await User.findById(id).select('-password');
      if (!user || !user.isActive) return next(new Error('Not authorized'));
      socket.userId = String(user._id);
      next();
    } catch {
      next(new Error('Not authorized'));
    }
  });

  io.on('connection', (socket) => {
    // Each user gets a private room. All of their open tabs join it.
    socket.join(`user:${socket.userId}`);
  });
};

// Send an event to one user
export const emitToUser = (userId, event, data) => {
  io?.to(`user:${userId}`).emit(event, data);
};