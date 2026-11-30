import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';
import { bootstrapProductionAdmins } from '../backend/src/seed/bootstrapProduction.js';
import { User } from '../backend/src/models/User.js';
import mongoose from 'mongoose';

let isInitialized = false;

/**
 * Vercel Serverless Function Handler
 * Connects to MongoDB Atlas on cold start, verifies initial admin bootstrap,
 * and passes the request directly to the Express application.
 */
export default async function handler(req, res) {
  // Connect to MongoDB Atlas if not already connected
  if (mongoose.connection.readyState !== 1) {
    const uri = process.env.MONGO_URI;
    if (uri && uri.trim() !== '') {
      try {
        await connectDB();
        if (!isInitialized) {
          try {
            const adminCount = await User.countDocuments({ role: 'admin' });
            if (adminCount < 5) {
              await bootstrapProductionAdmins();
            }
            isInitialized = true;
          } catch (initErr) {
            console.warn('Admin bootstrap notice:', initErr.message);
          }
        }
      } catch (dbErr) {
        console.warn('Serverless DB connection notice:', dbErr.message);
      }
    }
  }

  // Gracefully guard routes requiring MongoDB if MONGO_URI is not yet configured
  const url = req.url || '';
  if (
    mongoose.connection.readyState !== 1 &&
    !url.includes('/health') &&
    !url.includes('/api-docs')
  ) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({
        success: false,
        message: 'Database connection awaiting MONGO_URI configuration in Vercel settings.',
        database: 'disconnected',
      })
    );
  }

  // Handle request through Express app
  return app(req, res);
}
