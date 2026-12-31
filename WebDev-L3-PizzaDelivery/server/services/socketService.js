import { Server } from 'socket.io';
import env from '../config/env.js';
import { verifyAuthToken } from '../utils/tokenUtils.js';

let ioInstance = null;

/**
 * Initializes Socket.IO attached to the Express HTTP server.
 * Clients authenticate with their JWT so status pushes go strictly to:
 *  - user:<userId> (the customer who owns the order)
 *  - admins (authorized admin dashboard sessions)
 */
export const initSocket = (httpServer) => {
  const allowedOrigins = env.clientUrl.split(',').map((origin) => origin.trim());

  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '').trim();

      if (!token) {
        return next(new Error('Authentication required for real-time updates'));
      }

      const decoded = verifyAuthToken(token);
      socket.user = {
        id: String(decoded.sub),
        role: decoded.role,
      };
      return next();
    } catch {
      return next(new Error('Invalid or expired socket token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);
    if (socket.user.role === 'admin') {
      socket.join('admins');
    }
  });

  console.log('[Socket.IO] Real-time order & admin notification server ready.');
  return ioInstance;
};

export const emitOrderStatusUpdated = (order) => {
  if (!ioInstance || !order) return;
  const payload = {
    orderId: String(order._id),
    orderNumber: order.orderNumber,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    statusHistory: order.statusHistory,
    updatedAt: new Date().toISOString(),
  };
  ioInstance.to(`user:${String(order.user?._id || order.user)}`).emit('order:statusUpdated', payload);
  ioInstance.to('admins').emit('order:statusUpdated', payload);
};

export const emitNewPaidOrder = (order) => {
  if (!ioInstance || !order) return;
  ioInstance.to('admins').emit('order:new', {
    orderId: String(order._id),
    orderNumber: order.orderNumber,
    total: order.pricing?.total || 0,
    orderStatus: order.orderStatus,
    createdAt: order.createdAt,
  });
};

export const emitLowStockAlert = (items) => {
  if (!ioInstance || !Array.isArray(items) || items.length === 0) return;
  ioInstance.to('admins').emit('inventory:lowStock', {
    count: items.length,
    items: items.map((i) => ({
      id: String(i._id),
      sku: i.sku,
      name: i.name,
      category: i.category,
      stock: i.stock,
      lowStockThreshold: i.lowStockThreshold,
      unit: i.unit,
    })),
    timestamp: new Date().toISOString(),
  });
};
