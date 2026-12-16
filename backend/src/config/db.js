import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { runSeed } from '../scripts/seed.js';

dotenv.config();

let mongod = null;
let connectionPromise = null;

/**
 * Connect to MongoDB with connection caching for serverless and local runs.
 */
export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      let dbUri = process.env.MONGODB_URI;
      let isMemory = false;

      // If no URI is provided in .env, spin up an in-memory MongoDB instance locally
      if (!dbUri) {
        if (process.env.VERCEL) {
          throw new Error('MONGODB_URI environment variable is required on Vercel.');
        }
        console.log('No MONGODB_URI found in .env. Starting in-memory MongoDB instance...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongod = await MongoMemoryServer.create();
        dbUri = mongod.getUri();
        isMemory = true;
      }

      await mongoose.connect(dbUri);
      console.log(`MongoDB Connected: ${mongoose.connection.host}`);

      // Auto-seed if using in-memory so the frontend always has data
      if (isMemory) {
        console.log('Auto-seeding in-memory database...');
        await runSeed();
      }

      return mongoose.connection;
    } catch (error) {
      connectionPromise = null;
      console.error(`Error connecting to MongoDB: ${error.message}`);
      throw error;
    }
  })();

  return connectionPromise;
};

export const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongod) {
      await mongod.stop();
    }
    console.log('MongoDB Disconnected');
  } catch (error) {
    console.error(`Error disconnecting from MongoDB: ${error.message}`);
    process.exit(1);
  }
};
