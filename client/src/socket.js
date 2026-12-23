import { io } from 'socket.io-client';
import api, { getToken } from './api/axios.js';

// Socket.io runs at the server root (http://localhost:5000), not under /api/v1
const SERVER_URL = new URL(api.defaults.baseURL, window.location.origin).origin;

export const socket = io(SERVER_URL, {
  autoConnect: false, // we connect only after login
  auth: (cb) => cb({ token: getToken() }), // read the latest token on every connect
});