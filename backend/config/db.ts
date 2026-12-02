import mongoose from 'mongoose';
import { env } from './env.ts';
import { logger } from '../utils/logger.ts';

export interface DatabaseStatus {
  mode: 'mongodb' | 'local-persistent';
  connected: boolean;
  databaseName: string;
  host: string;
  message: string;
}

let activeMode: 'mongodb' | 'local-persistent' = 'local-persistent';
let connectionMessage =
  'MONGODB_URI not configured; running on local persistent storage (.data/hms-store.json).';

export async function connectDatabase(): Promise<DatabaseStatus> {
  if (!env.MONGODB_URI) {
    activeMode = 'local-persistent';
    connectionMessage =
      'MONGODB_URI not configured; running on local persistent storage (.data/hms-store.json).';
    logger.warn(connectionMessage);
    return getDatabaseStatus();
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 6000,
    });
    activeMode = 'mongodb';
    connectionMessage = 'Connected to MongoDB database.';
    logger.info(`MongoDB connected: ${mongoose.connection.name} (${mongoose.connection.host})`);

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected.');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected.');
    });
  } catch (err) {
    activeMode = 'local-persistent';
    const msg = err instanceof Error ? err.message : 'Unknown connection error';
    connectionMessage = `MongoDB unreachable (${msg}); using local persistent storage.`;
    logger.error('MongoDB connection failed, falling back to local persistent storage', err);
  }

  return getDatabaseStatus();
}

export function isMongoMode(): boolean {
  return activeMode === 'mongodb' && mongoose.connection.readyState === 1;
}

export function getDatabaseStatus(): DatabaseStatus {
  if (isMongoMode()) {
    return {
      mode: 'mongodb',
      connected: true,
      databaseName: mongoose.connection.name || 'hotel_management',
      host: mongoose.connection.host || 'mongodb-cluster',
      message: 'MongoDB Atlas / Server connected',
    };
  }

  return {
    mode: 'local-persistent',
    connected: true,
    databaseName: 'hms-store.json',
    host: 'local-filesystem',
    message: connectionMessage,
  };
}
