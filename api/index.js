import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';
import { bootstrapProductionAdmins } from '../backend/src/seed/bootstrapProduction.js';
import { User } from '../backend/src/models/User.js';

let isInitialized = false;

// Middleware to ensure MongoDB Atlas connection on serverless requests
app.use(async (req, res, next) => {
  try {
    const uri = process.env.MONGO_URI;
    if (uri && uri.trim() !== '') {
      await connectDB();
      if (!isInitialized) {
        try {
          const adminCount = await User.countDocuments({ role: 'admin' });
          if (adminCount < 5) {
            await bootstrapProductionAdmins();
          }
          isInitialized = true;
        } catch (initErr) {
          console.warn('Admin bootstrap check notice:', initErr.message);
        }
      }
    }
  } catch (err) {
    console.warn('Serverless DB connection notice:', err.message);
  }
  next();
});

export default app;
