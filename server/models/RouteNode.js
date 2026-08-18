import mongoose from 'mongoose';

const routeNodeSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    nodeType: {
      type: String,
      enum: ['intersection', 'entrance', 'gate', 'waypoint', 'destination'],
      default: 'waypoint',
    },
    status: {
      type: String,
      enum: ['active', 'closed'],
      default: 'active',
    },
    // Optional link to a Location document (e.g., building entrance)
    linkedLocation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      default: null,
    },
    label: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Index for spatial lookups
routeNodeSchema.index({ x: 1, y: 1 });
routeNodeSchema.index({ status: 1 });

export default mongoose.model('RouteNode', routeNodeSchema);
