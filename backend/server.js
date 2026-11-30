import http from 'http';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { initSocket } from './src/config/socket.js';
import { PORT } from './src/config/env.js';
import { startMedicationCron } from './src/jobs/medicationReminderJob.js';

const startServer = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    // 1.1 Always ensure the 5 official production administrators exist on server startup
    try {
      const { bootstrapProductionAdmins } = await import('./src/seed/bootstrapProduction.js');
      await bootstrapProductionAdmins();
    } catch (bootstrapErr) {
      console.warn('Admin bootstrap notice:', bootstrapErr.message);
    }

    // 1.2 Always ensure the full operational dataset exists if empty
    try {
      const { User } = await import('./src/models/User.js');
      const operationalUserCount = await User.countDocuments({ role: { $ne: 'admin' } });
      if (operationalUserCount === 0) {
        console.log('No operational accounts found. Seeding 50 seniors, 10 caretakers, 5 drivers, 13 activities...');
        const { seedOperationalData } = await import('./src/seed/seedOperationalData.js');
        await seedOperationalData();
      }
    } catch (seedErr) {
      console.warn('Operational seed notice:', seedErr.message);
    }

    // 2. Create HTTP Server
    const server = http.createServer(app);

    // 3. Initialize Socket.IO
    initSocket(server);

    // 4. Start background cron jobs
    startMedicationCron();

    // 5. Start listening
    const serverPort = PORT || 5000;
    server.listen(serverPort, () => {
      console.log(`====================================================`);
      console.log(`  ElderConnect Backend API Server running on port ${serverPort}`);
      console.log(`  REST API Root:      http://localhost:${serverPort}/api`);
      console.log(`  Swagger UI Docs:    http://localhost:${serverPort}/api-docs`);
      console.log(`  Health Check:       http://localhost:${serverPort}/health`);
      console.log(`====================================================`);
    });

    // Graceful error handling
    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Promise Rejection:', err);
    });

    process.on('uncaughtException', (err) => {
      console.error('Uncaught Exception:', err);
    });
  } catch (error) {
    console.error('Fatal Server Startup Error:', error);
    process.exit(1);
  }
};

startServer();
