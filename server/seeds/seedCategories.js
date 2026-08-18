import '../config/env.js';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import { config } from '../config/env.js';

const CATEGORIES = [
  { name: 'Academic', slug: 'academic', emoji: '🎓', color: '#3b82f6', sortOrder: 1 },
  { name: 'Administration', slug: 'administration', emoji: '🏛️', color: '#6366f1', sortOrder: 2 },
  { name: 'Hostel', slug: 'hostel', emoji: '🏠', color: '#f59e0b', sortOrder: 3 },
  { name: 'Food', slug: 'food', emoji: '🍔', color: '#ef4444', sortOrder: 4 },
  { name: 'Parking', slug: 'parking', emoji: '🚗', color: '#64748b', sortOrder: 5 },
  { name: 'Sports', slug: 'sports', emoji: '🏆', color: '#22c55e', sortOrder: 6 },
  { name: 'Medical', slug: 'medical', emoji: '🏥', color: '#ec4899', sortOrder: 7 },
  { name: 'Services', slug: 'services', emoji: '🔧', color: '#8b5cf6', sortOrder: 8 },
  { name: 'Religious', slug: 'religious', emoji: '🕍', color: '#f97316', sortOrder: 9 },
  { name: 'Landmark', slug: 'landmark', emoji: '📍', color: '#14b8a6', sortOrder: 10 },
  { name: 'Emergency', slug: 'emergency', emoji: '🚨', color: '#dc2626', sortOrder: 11 },
];

export async function seedCategories() {
  for (const cat of CATEGORIES) {
    await Category.findOneAndUpdate(
      { slug: cat.slug },
      cat,
      { upsert: true, new: true }
    );
  }
  console.log(`✅ Seeded ${CATEGORIES.length} categories`);
}

if (process.argv[1].includes('seedCategories')) {
  mongoose.connect(config.mongoUri).then(async () => {
    await seedCategories();
    await mongoose.disconnect();
  });
}
