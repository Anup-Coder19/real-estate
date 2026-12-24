import { io } from 'socket.io-client';
import api, { freshToken } from './api/axios.js';

// Socket.io runs at the server root (http://localhost:5000), not under /api/v1
const SERVER_URL = new URL(api.defaults.baseURL, window.location.origin).origin;

export const socket = io(SERVER_URL, {
  autoConnect: false, // we connect only after login
  auth: (cb) => freshToken().then((token) => cb({ token })), // a valid token on every (re)connect
});
