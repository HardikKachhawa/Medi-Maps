import mongoose from 'mongoose';
import { config } from '../config/env.js';
import { seedCategories } from './seedCategories.js';
import { seedLocations } from './seedLocations.js';
import { seedRouteGraph } from './seedRouteGraph.js';
import { seedAdmin } from './seedAdmin.js';

async function runAllSeeds() {
  console.log('🌱 Starting Medi Maps database seeding...\n');
  await mongoose.connect(config.mongoUri);
  console.log('✅ Connected to MongoDB\n');

  console.log('Step 1/4: Seeding categories...');
  await seedCategories();

  console.log('\nStep 2/4: Seeding locations...');
  await seedLocations();

  console.log('\nStep 3/4: Seeding route graph...');
  await seedRouteGraph();

  console.log('\nStep 4/4: Seeding admin user...');
  await seedAdmin();

  console.log('\n✅ All seeds complete!');
  await mongoose.disconnect();
  process.exit(0);
}

runAllSeeds().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
