import '../config/env.js';
import mongoose from 'mongoose';
import Location from '../models/Location.js';
import Category from '../models/Category.js';
import { config } from '../config/env.js';
import { LOCATION_SEED_DATA } from './data.js';

export async function seedLocations() {
  const categories = await Category.find({});
  const categoryMap = {};
  categories.forEach((c) => { categoryMap[c.slug] = c._id; });

  let created = 0;
  let skipped = 0;

  for (const loc of LOCATION_SEED_DATA) {
    const categoryId = categoryMap[loc.categorySlug];
    if (!categoryId) {
      console.warn(`⚠️  Category not found for slug: ${loc.categorySlug}, skipping ${loc.name}`);
      skipped++;
      continue;
    }

    const existing = await Location.findOne({ name: loc.name });
    if (existing) {
      skipped++;
      continue;
    }

    const photos = [];
    if (loc.photo) {
      photos.push({
        url: `/uploads/${loc.photo}`,
        caption: loc.name,
        isPrimary: true,
        filename: loc.photo,
      });
    }

    await Location.create({
      name: loc.name,
      category: categoryId,
      description: loc.description,
      coords: loc.coords,
      photos,
      emoji: loc.emoji || '',
      highlightColor: loc.highlightColor || '',
      tags: loc.tags || [],
      status: 'active',
    });
    created++;
  }

  // Validate missing images
  const missing = LOCATION_SEED_DATA.filter((l) => !l.photo);
  if (missing.length > 0) {
    console.warn(`⚠️  ${missing.length} location(s) have no photo: ${missing.map((l) => l.name).join(', ')}`);
  }

  console.log(`✅ Seeded locations: ${created} created, ${skipped} skipped`);
}

if (process.argv[1].includes('seedLocations')) {
  mongoose.connect(config.mongoUri).then(async () => {
    await seedLocations();
    await mongoose.disconnect();
  });
}
