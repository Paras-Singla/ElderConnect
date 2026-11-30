import { io } from 'socket.io-client';

let socket = null;

export const initSocketClient = () => {
  if (!socket) {
    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    socket = io(SOCKET_URL, {
      withCredentials: true,
      autoConnect: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected to ElderConnect Realtime Server:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('[Socket] Disconnected from ElderConnect Server');
    });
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
