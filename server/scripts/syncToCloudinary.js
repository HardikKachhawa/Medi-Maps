import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import '../config/env.js';
import { config } from '../config/env.js';
import Location from '../models/Location.js';
import { isCloudinaryConfigured, uploadToCloudinary } from '../services/cloudinaryService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../uploads');

async function syncAllPhotos() {
  console.log('🚀 Starting Cloudinary photo sync...\n');

  if (!isCloudinaryConfigured()) {
    console.error('❌ Cloudinary is not configured. Please set the following in your server/.env:');
    console.error('   CLOUDINARY_CLOUD_NAME=your_cloud_name');
    console.error('   CLOUDINARY_API_KEY=your_api_key');
    console.error('   CLOUDINARY_API_SECRET=your_api_secret\n');
    process.exit(1);
  }

  await mongoose.connect(config.mongoUri);
  console.log('✅ Connected to MongoDB Atlas\n');

  const locations = await Location.find({ 'photos.0': { $exists: true } });
  console.log(`Found ${locations.length} locations with photos.\n`);

  let successCount = 0;
  let skipCount = 0;
  let failCount = 0;

  for (const loc of locations) {
    let updated = false;

    for (let i = 0; i < loc.photos.length; i++) {
      const photo = loc.photos[i];
      const filename = photo.filename || path.basename(photo.url);
      const localFilePath = path.join(uploadsDir, filename);

      // Skip if already a Cloudinary or remote URL
      if (photo.url.startsWith('http://') || photo.url.startsWith('https://')) {
        console.log(`⏩ [${loc.name}] Already hosted on Cloud: ${photo.url}`);
        skipCount++;
        continue;
      }

      if (!fs.existsSync(localFilePath)) {
        console.warn(`⚠️ [${loc.name}] Local file not found: ${localFilePath}`);
        failCount++;
        continue;
      }

      try {
        console.log(`⏳ [${loc.name}] Uploading ${filename} to Cloudinary...`);
        const result = await uploadToCloudinary(localFilePath, `${loc.slug || loc.name}`);
        loc.photos[i].url = result.secureUrl;
        loc.photos[i].publicId = result.publicId;
        updated = true;
        successCount++;
        console.log(`✅ [${loc.name}] Uploaded -> ${result.secureUrl}`);
      } catch (err) {
        console.error(`❌ [${loc.name}] Failed to upload ${filename}:`, err.message);
        failCount++;
      }
    }

    if (updated) {
      await loc.save();
    }
  }

  console.log('\n========================================');
  console.log(`🎉 Cloudinary Sync Completed!`);
  console.log(`   ✅ Successfully Uploaded : ${successCount}`);
  console.log(`   ⏩ Already on Cloud      : ${skipCount}`);
  console.log(`   ❌ Failed                : ${failCount}`);
  console.log('========================================\n');

  await mongoose.disconnect();
  process.exit(0);
}

syncAllPhotos().catch((err) => {
  console.error('Fatal error during sync:', err);
  process.exit(1);
});
