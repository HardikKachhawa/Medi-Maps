import '../config/env.js';
import mongoose from 'mongoose';
import RouteNode from '../models/RouteNode.js';
import RouteEdge from '../models/RouteEdge.js';
import { config } from '../config/env.js';
import { ROAD_SEED_DATA } from './data.js';

function coordKey(x, y) {
  return `${x},${y}`;
}

function euclidean(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

export async function seedRouteGraph() {
  // Collect all unique nodes from all 18 roads
  const uniqueNodes = new Map(); // key → {x, y}

  for (const road of ROAD_SEED_DATA) {
    for (const [x, y] of road) {
      const key = coordKey(x, y);
      if (!uniqueNodes.has(key)) {
        uniqueNodes.set(key, { x, y });
      }
    }
  }

  console.log(`  Found ${uniqueNodes.size} unique route nodes`);

  // Insert all nodes, track id map
  const nodeIdMap = new Map(); // coordKey → ObjectId

  for (const [key, { x, y }] of uniqueNodes) {
    const existing = await RouteNode.findOne({ x, y });
    if (existing) {
      nodeIdMap.set(key, existing._id);
    } else {
      const node = await RouteNode.create({ x, y, nodeType: 'waypoint', status: 'active' });
      nodeIdMap.set(key, node._id);
    }
  }

  // Insert edges for each consecutive pair in every road
  let edgeCount = 0;
  let skipped = 0;

  for (const road of ROAD_SEED_DATA) {
    for (let i = 0; i < road.length - 1; i++) {
      const [x1, y1] = road[i];
      const [x2, y2] = road[i + 1];
      const fromId = nodeIdMap.get(coordKey(x1, y1));
      const toId = nodeIdMap.get(coordKey(x2, y2));
      const distance = euclidean(x1, y1, x2, y2);

      // Check both directions (bidirectional)
      const existingEdge = await RouteEdge.findOne({
        $or: [
          { fromNode: fromId, toNode: toId },
          { fromNode: toId, toNode: fromId },
        ],
      });

      if (existingEdge) {
        skipped++;
        continue;
      }

      await RouteEdge.create({
        fromNode: fromId,
        toNode: toId,
        distance: Math.round(distance * 100) / 100,
        pathType: 'path',
        walkingAllowed: true,
        status: 'active',
      });
      edgeCount++;
    }
  }

  console.log(`✅ Route graph seeded: ${nodeIdMap.size} nodes, ${edgeCount} edges created (${skipped} skipped as duplicates)`);
}

if (process.argv[1].includes('seedRouteGraph')) {
  mongoose.connect(config.mongoUri).then(async () => {
    await seedRouteGraph();
    await mongoose.disconnect();
  });
}
