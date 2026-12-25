import mongoose from 'mongoose';
import env from './env.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const getDbStatus = () => {
  if (!env.mongoUri) {
    return {
      configured: false,
      state: 'not_configured',
      database: null,
      host: null,
    };
  }

  return {
    configured: true,
    state: READY_STATES[mongoose.connection.readyState] || 'unknown',
    database: mongoose.connection.name || null,
    host: mongoose.connection.host || null,
  };
};

export const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * Connects to MongoDB Atlas via Mongoose.
 * During Day 1 setup, if MONGODB_URI is not yet configured, we log a clear
 * warning and allow the HTTP server + health check to keep running cleanly.
 */
const connectDB = async () => {
  if (!env.mongoUri) {
    console.warn(
      '[DB] MONGODB_URI is not set in server/.env. Running in awaiting-configuration mode.\n' +
        '     Copy server/.env.example to server/.env and add your MongoDB Atlas URI to enable live persistence.'
    );
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    console.error(`[DB] Connection failed: ${error.message}`);
    return false;
  }
};

export default connectDB;
