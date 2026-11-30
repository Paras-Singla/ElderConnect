import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';
import { bootstrapProductionAdmins } from '../backend/src/seed/bootstrapProduction.js';
import { User } from '../backend/src/models/User.js';

let isInitialized = false;

async function ensureDbInit() {
  await connectDB();
  if (!isInitialized) {
    try {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount < 5) {
        await bootstrapProductionAdmins();
      }
      isInitialized = true;
    } catch (err) {
      console.warn('Vercel serverless DB initialization notice:', err.message);
    }
  }
}

export default async function handler(req, res) {
  // Normalize req.url to ensure /api prefix is present for Express routing
  if (req.url && !req.url.startsWith('/api')) {
    req.url = '/api' + req.url;
  }

  try {
    await ensureDbInit();
  } catch (err) {
    console.error('Vercel serverless DB connection error:', err.message);
  }

  return app(req, res);
}
