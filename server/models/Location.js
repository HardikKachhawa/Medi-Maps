import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema({
  url: { type: String, required: true },
  caption: { type: String, default: '' },
  isPrimary: { type: Boolean, default: false },
  filename: { type: String },
});

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    // Custom campus map coordinates (L.CRS.Simple, [0,1000] space)
    coords: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'maintenance', 'restricted', 'temporarily_closed'],
      default: 'active',
      index: true,
    },
    photos: [photoSchema],
    emoji: {
      type: String,
      default: '',
    },
    highlightColor: {
      type: String,
      default: '',
    },
    // Optional structured data
    facilities: [String],
    tags: [String],
    // Soft delete
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for full-text search
locationSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Auto-generate slug from name (async hook — no next() needed in Mongoose v7+)
locationSchema.pre('save', async function () {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
});

locationSchema.virtual('primaryPhoto').get(function () {
  if (!this.photos || this.photos.length === 0) return null;
  return this.photos.find((p) => p.isPrimary) || this.photos[0];
});

locationSchema.set('toJSON', { virtuals: true });
locationSchema.set('toObject', { virtuals: true });

export default mongoose.model('Location', locationSchema);
