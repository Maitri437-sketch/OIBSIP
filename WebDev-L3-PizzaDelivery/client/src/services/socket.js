import { io } from 'socket.io-client';
import { AUTH_TOKEN_KEY } from './api';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/api\/?$/,
  ''
);

let socketInstance = null;

/**
 * Connects (or reuses) an authenticated Socket.IO connection for real-time
 * order status updates and admin low-stock notifications.
 */
export const getSocket = () => {
  let token = '';
  try {
    token = window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return null;
  }

  if (!token) return null;

  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });
  } else {
    socketInstance.auth = { token };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
  }

  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
