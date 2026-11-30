import { seedOperationalData } from './seedOperationalData.js';
import { closeDB } from '../config/db.js';

export const seedDatabase = async (shouldExit = false) => {
  try {
    const result = await seedOperationalData();
    if (shouldExit) {
      await closeDB();
      process.exit(0);
    }
    return result;
  } catch (error) {
    console.error('Database seeding failed:', error);
    if (shouldExit) {
      await closeDB();
      process.exit(1);
    }
    throw error;
  }
};

if (process.argv[1]?.endsWith('seed.js')) {
  seedDatabase(true);
}
