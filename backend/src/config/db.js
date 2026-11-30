import mongoose from 'mongoose';
import { ENV } from './env.js';

let mongodInstance = null;
let cachedPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    try {
      return await cachedPromise;
    } catch (e) {
      cachedPromise = null;
    }
  }

  const uri = process.env.MONGO_URI || ENV.MONGO_URI;

  if (uri && uri.trim() !== '') {
    try {
      console.log(`Connecting to MongoDB URI...`);
      cachedPromise = mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      });
      const conn = await cachedPromise;
      console.log(`✓ MongoDB Connected Successfully: ${conn.connection.host} (DB: ${conn.connection.name})`);
      return conn;
    } catch (err) {
      cachedPromise = null;
      const maskedUri = uri.replace(/\/\/[^@]+@/, '//***:***@');
      console.warn(`Direct MongoDB connection to ${maskedUri} failed: ${err.message}`);
      if (process.env.NODE_ENV === 'production') {
        console.error('FATAL: Failed to connect to MongoDB Atlas in production environment. Please verify MONGO_URI.');
        throw err;
      }
      console.log(`Falling back to local embedded MongoDB instance for seamless zero-config execution...`);
    }
  }

  if (process.env.NODE_ENV === 'production') {
    console.warn('Notice: MONGO_URI is not yet configured in production environment.');
    return null;
  }

  // Attempt local default 27017 first
  try {
    const localUri = 'mongodb://127.0.0.1:27017/elderconnect';
    const conn = await mongoose.connect(localUri, { serverSelectionTimeoutMS: 2000 });
    console.log(`Connected to local MongoDB daemon: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    // If local daemon is not running, spin up embedded Mongo server
    try {
      console.log(`Starting embedded MongoDB engine via mongodb-memory-server...`);
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create({
        instance: {
          dbName: 'elderconnect',
        },
      });
      const memoryUri = mongodInstance.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`Embedded MongoDB started & connected at: ${memoryUri}`);
      return conn;
    } catch (memErr) {
      console.error(`CRITICAL: Could not connect to any MongoDB instance:`, memErr);
      throw memErr;
    }
  }
};

export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongodInstance) {
      await mongodInstance.stop();
    }
  } catch (err) {
    console.error('Error closing MongoDB connection:', err);
  }
};
