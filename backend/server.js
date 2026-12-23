import { createServer } from 'node:http';
import app from './src/app.js';
import connectDB from './src/config/db.config.js';
import { envConfig } from './src/config/env.config.js';
import { initSocket } from './src/socket.js';

await connectDB();

const httpServer = createServer(app); // Express and Socket.io share this server
initSocket(httpServer);

httpServer.listen(envConfig.PORT, () => console.log(`API on http://localhost:${envConfig.PORT}`));