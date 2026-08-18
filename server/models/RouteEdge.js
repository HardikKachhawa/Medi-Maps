import mongoose from 'mongoose';

const routeEdgeSchema = new mongoose.Schema(
  {
    fromNode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RouteNode',
      required: true,
    },
    toNode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RouteNode',
      required: true,
    },
    distance: {
      type: Number,
      required: true, // Euclidean pixel distance
    },
    pathType: {
      type: String,
      enum: ['road', 'path', 'walkway', 'driveway'],
      default: 'path',
    },
    walkingAllowed: {
      type: Boolean,
      default: true,
    },
    bicycleAllowed: {
      type: Boolean,
      default: true,
    },
    vehicleAllowed: {
      type: Boolean,
      default: false,
    },
    accessible: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'restricted'],
      default: 'active',
    },
    // Admin closure note
    closureReason: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

routeEdgeSchema.index({ fromNode: 1, toNode: 1 });
routeEdgeSchema.index({ status: 1 });

export default mongoose.model('RouteEdge', routeEdgeSchema);
