import { createApp } from './app.js';
import { connectDatabase, syncDatabase } from './config/database.js';
import { env } from './config/env.js';

const app = createApp();

const startServer = async () => {
  try {
    await connectDatabase();
    await syncDatabase();

    app.listen(env.port, () => {
      console.log(`API listening on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start the API server:', error);
    process.exit(1);
  }
};

startServer();