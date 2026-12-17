import { env } from './config/env.js';
import { connectDB, disconnectDB, isPlaceholderMongoUri } from './config/db.js';
import app from './app.js';

async function startServer() {
  if (!isPlaceholderMongoUri(env.MONGODB_URI)) {
    await connectDB(env.MONGODB_URI);
    console.log('Connected to MongoDB');
  } else if (env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI must be configured in production.');
  } else {
    console.warn(
      'MongoDB connection skipped: MONGODB_URI in server/.env still uses placeholder values.',
    );
  }

  const server = app.listen(env.PORT, () => {
    console.log(`CampusNotes server running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((error) => {
  console.error('Failed to start CampusNotes server:', error.message);
  process.exit(1);
});
