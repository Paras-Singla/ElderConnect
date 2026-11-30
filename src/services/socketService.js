import { io } from 'socket.io-client';

let socket = null;

export const initSocketClient = () => {
  if (!socket) {
    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;
    if (!SOCKET_URL) {
      // Gracefully operate in API polling mode when no external WebSocket server is configured
      return null;
    }

    try {
      socket = io(SOCKET_URL, {
        withCredentials: true,
        autoConnect: true,
        reconnectionAttempts: 3,
        reconnectionDelay: 2000,
        timeout: 5000,
      });

      socket.on('connect', () => {
        console.log('[Socket] Connected to ElderConnect Realtime Server:', socket.id);
      });

      socket.on('disconnect', () => {
        console.log('[Socket] Disconnected from ElderConnect Server');
      });

      socket.on('connect_error', (err) => {
        console.info('[Socket] Realtime connection fallback to HTTP polling:', err.message);
      });
    } catch (e) {
      console.info('[Socket] Realtime initialization skipped:', e.message);
      return null;
    }
  }
  return socket;
};

export const getSocket = () => {
  return socket || initSocketClient();
};

export const joinUserRoom = (userId) => {
  const s = getSocket();
  if (s && userId) {
    s.emit('join_user_room', userId);
  }
};

export const joinGroupRoom = (groupId) => {
  const s = getSocket();
  if (s && groupId) {
    s.emit('join_group_room', groupId);
  }
};

export default {
  initSocketClient,
  getSocket,
  joinUserRoom,
  joinGroupRoom,
};
