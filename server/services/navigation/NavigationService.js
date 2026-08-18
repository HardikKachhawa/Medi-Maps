import { loadGraph, findNearestNode } from './graphLoader.js';
import { DijkstraEngine } from './DijkstraEngine.js';
import Location from '../../models/Location.js';
import { ApiError } from '../../utils/ApiError.js';

/**
 * NavigationService — orchestrates routing from origin to destination.
 * Abstracts the routing engine so A* can be swapped in later.
 */
export class NavigationService {
  /**
   * Calculate a route.
   * @param {object} origin      - { x, y } or { locationId }
   * @param {object} destination - { x, y } or { locationId }
   * @param {object} options     - { accessibility, mode }
   */
  static async calculateRoute(origin, destination, options = {}) {
    // Resolve origin coords
    const originCoords = await NavigationService._resolveCoords(origin, 'origin');
    const destCoords = await NavigationService._resolveCoords(destination, 'destination');

    // Same location check
    const sameLocation =
      Math.abs(originCoords.x - destCoords.x) < 5 &&
      Math.abs(originCoords.y - destCoords.y) < 5;

    if (sameLocation) {
      return {
        sameLocation: true,
        message: "You're already at your destination.",
        route: [originCoords],
        distance: 0,
        distanceLabel: '0 m',
        etaMinutes: 0,
        etaLabel: '0 min',
        instructions: ["You're already at your destination."],
      };
    }

    // Load graph from MongoDB
    const { nodeMap, adjacency } = await loadGraph();

    if (nodeMap.size === 0) {
      throw new ApiError(503, 'Route graph is not available. Please contact an administrator.');
    }

    // Find nearest nodes
    const startNodeId = findNearestNode(originCoords.x, originCoords.y, nodeMap);
    const endNodeId = findNearestNode(destCoords.x, destCoords.y, nodeMap);

    if (!startNodeId || !endNodeId) {
      throw new ApiError(404, 'Could not find a valid starting point on the campus path network.');
    }

    // Run Dijkstra
    const engine = new DijkstraEngine(adjacency, nodeMap);
    const result = engine.findPath(startNodeId, endNodeId);

    if (!result) {
      throw new ApiError(404, 'No walkable route is currently available between these locations.');
    }

    const { path, pixelDistance } = result;
    const metrics = DijkstraEngine.calculateMetrics(pixelDistance);
    const instructions = DijkstraEngine.generateInstructions(path);

    // Build route coords array, prepending origin and appending destination
    const routeCoords = [
      originCoords,
      ...path.map((n) => ({ x: n.x, y: n.y })),
      destCoords,
    ];

    return {
      sameLocation: false,
      route: routeCoords,
      ...metrics,
      instructions,
      origin: originCoords,
      destination: destCoords,
    };
  }

  /**
   * Resolve { x, y } from either a coordinate pair or a locationId.
   */
  static async _resolveCoords(point, label) {
    if (point.locationId) {
      const loc = await Location.findById(point.locationId);
      if (!loc) {
        throw new ApiError(404, `${label} location not found.`);
      }
      return { x: loc.coords.x, y: loc.coords.y };
    }
    if (point.x !== undefined && point.y !== undefined) {
      return { x: Number(point.x), y: Number(point.y) };
    }
    throw new ApiError(400, `Invalid ${label}: must provide either locationId or {x, y}.`);
  }
}
