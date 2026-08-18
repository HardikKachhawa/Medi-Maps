import app from './app.js';
import connectDB from './config/db.js';
import { config } from './config/env.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    console.log(`\n🗺️  Medi Maps API running`);
    console.log(`   Environment : ${config.nodeEnv}`);
    console.log(`   Port        : ${config.port}`);
    console.log(`   Health      : http://localhost:${config.port}/health`);
    console.log(`   API Base    : http://localhost:${config.port}/api/v1\n`);
  });
};

startServer().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
