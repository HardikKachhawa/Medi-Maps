import { config } from '../../config/env.js';

// Pixel-to-meter: 1 map unit ≈ 0.75 meters
const METERS_PER_PIXEL = 0.75;
const WALKING_SPEED_M_PER_MIN = (config.mapCalibration.walkingSpeedKmh * 1000) / 60; // 83.3 m/min

/**
 * Server-side Dijkstra routing engine.
 * Operates on the adjacency list produced by graphLoader.
 */
export class DijkstraEngine {
  /**
   * @param {Map} adjacency - nodeId → [{neighborId, distance}]
   * @param {Map} nodeMap   - nodeId → {x, y, ...}
   */
  constructor(adjacency, nodeMap) {
    this.adjacency = adjacency;
    this.nodeMap = nodeMap;
  }

  /**
   * Find shortest path from startId to endId using Dijkstra.
   * Returns {path, pixelDistance} or null if no path found.
   */
  findPath(startId, endId) {
    if (startId === endId) {
      const node = this.nodeMap.get(startId);
      return {
        path: [node],
        pixelDistance: 0,
      };
    }

    const dist = new Map();
    const prev = new Map();
    const visited = new Set();

    // Initialize all distances to Infinity
    for (const [id] of this.adjacency) {
      dist.set(id, Infinity);
    }
    dist.set(startId, 0);

    // Simple priority queue using a Map
    while (true) {
      // Pick unvisited node with smallest distance
      let currId = null;
      let currDist = Infinity;
      for (const [id, d] of dist) {
        if (!visited.has(id) && d < currDist) {
          currDist = d;
          currId = id;
        }
      }

      if (currId === null || currId === endId) break;
      visited.add(currId);

      const neighbors = this.adjacency.get(currId) || [];
      for (const { neighborId, distance } of neighbors) {
        if (visited.has(neighborId)) continue;
        const alt = dist.get(currId) + distance;
        if (alt < (dist.get(neighborId) ?? Infinity)) {
          dist.set(neighborId, alt);
          prev.set(neighborId, currId);
        }
      }
    }

    // Reconstruct path
    const pathIds = [];
    let u = endId;
    while (u !== undefined) {
      pathIds.unshift(u);
      u = prev.get(u);
    }

    // Path is invalid if it doesn't reach start
    if (pathIds[0] !== startId) return null;

    const path = pathIds.map((id) => this.nodeMap.get(id));
    const pixelDistance = dist.get(endId);

    return { path, pixelDistance };
  }

  /**
   * Convert pixel distance to real-world meters and ETA.
   */
  static calculateMetrics(pixelDistance) {
    const meters = pixelDistance * METERS_PER_PIXEL;
    const minutes = meters / WALKING_SPEED_M_PER_MIN;

    return {
      distanceMeters: Math.round(meters),
      distanceLabel: meters >= 1000
        ? `${(meters / 1000).toFixed(1)} km`
        : `${Math.round(meters)} m`,
      etaMinutes: Math.max(1, Math.round(minutes)),
      etaLabel: `~${Math.max(1, Math.round(minutes))} min walk`,
    };
  }

  /**
   * Generate simple turn-by-turn instructions from a path.
   */
  static generateInstructions(path) {
    if (!path || path.length < 2) return ['You are already at your destination.'];

    const instructions = ['Start walking toward your destination.'];

    // Simple instruction based on path length
    const segments = path.length - 1;
    if (segments > 5) {
      instructions.push(`Follow the campus path for ${segments} segments.`);
    }
    instructions.push('You have arrived at your destination.');
    return instructions;
  }
}
