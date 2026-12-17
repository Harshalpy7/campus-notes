import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Detect missing or unedited .env.example MongoDB URI placeholders.
 * @param {string | undefined} uri
 */
export function isPlaceholderMongoUri(uri) {
  if (!uri || typeof uri !== 'string' || !uri.trim()) {
    return true;
  }

  return (
    uri.includes('<username>') ||
    uri.includes('<password>') ||
    uri.includes('<cluster>')
  );
}

/**
 * Connect Mongoose to MongoDB.
 * @param {string} [uri]
 */
export async function connectDB(uri = env.MONGODB_URI) {
  if (isPlaceholderMongoUri(uri)) {
    throw new Error(
      'MONGODB_URI is not configured with valid MongoDB connection credentials.',
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

/**
 * Disconnect Mongoose cleanly.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Return current MongoDB connection health metadata.
 */
export function getDbStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    state: READY_STATE_LABELS[readyState] || 'unknown',
    connected: readyState === 1,
    name: readyState === 1 ? mongoose.connection.name : null,
  };
}
