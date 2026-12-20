import app from './src/app.js';
import connectDB from './src/config/db.config.js';
import { envConfig } from './src/config/env.config.js';

await connectDB();
app.listen(envConfig.PORT, () => console.log(`API on http://localhost:${envConfig.PORT}`));