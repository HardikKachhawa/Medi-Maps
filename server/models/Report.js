import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        'wrong_location',
        'wrong_route',
        'blocked_road',
        'wrong_photo',
        'wrong_info',
        'missing_location',
        'other',
      ],
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 1000,
    },
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      default: null,
    },
    coords: {
      x: Number,
      y: Number,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Allow anonymous reports
    },
    contactEmail: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'resolved', 'rejected'],
      default: 'submitted',
      index: true,
    },
    adminNote: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);
