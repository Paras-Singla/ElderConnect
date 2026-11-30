import { connectDB, closeDB } from '../config/db.js';
import { bootstrapProductionAdmins } from '../seed/bootstrapProduction.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * CLI Bootstrap command for initializing the 5 project team Administrator accounts
 * Usage: node src/scripts/bootstrapAdmin.js
 */
const run = async () => {
  try {
    await bootstrapProductionAdmins();
    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error('Admin bootstrap failed:', error);
    await closeDB();
    process.exit(1);
  }
};

run();
