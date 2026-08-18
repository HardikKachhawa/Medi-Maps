import RouteNode from '../../models/RouteNode.js';
import RouteEdge from '../../models/RouteEdge.js';

/**
 * Loads the active routing graph from MongoDB.
 * Returns adjacency list and node map for use by routing algorithms.
 */
export async function loadGraph() {
  // Load all active nodes
  const nodes = await RouteNode.find({ status: 'active' }).lean();

  // Load all active, walkable edges
  const edges = await RouteEdge.find({
    status: 'active',
    walkingAllowed: true,
  }).lean();

  // Build node map: id (string) → {x, y, _id}
  const nodeMap = new Map();
  for (const node of nodes) {
    nodeMap.set(node._id.toString(), node);
  }

  // Build adjacency list: nodeId → [{neighborId, distance}]
  const adjacency = new Map();
  for (const node of nodes) {
    adjacency.set(node._id.toString(), []);
  }

  for (const edge of edges) {
    const fromId = edge.fromNode.toString();
    const toId = edge.toNode.toString();

    if (adjacency.has(fromId) && adjacency.has(toId)) {
      // Bidirectional
      adjacency.get(fromId).push({ neighborId: toId, distance: edge.distance });
      adjacency.get(toId).push({ neighborId: fromId, distance: edge.distance });
    }
  }

  return { nodeMap, adjacency };
}

/**
 * Finds the nearest graph node to a given (x, y) coordinate.
 * @param {number} x
 * @param {number} y
 * @param {Map} nodeMap - loaded from loadGraph()
 * @returns {string} nodeId of nearest node
 */
export function findNearestNode(x, y, nodeMap) {
  let nearestId = null;
  let minDist = Infinity;

  for (const [id, node] of nodeMap) {
    const d = Math.hypot(node.x - x, node.y - y);
    if (d < minDist) {
      minDist = d;
      nearestId = id;
    }
  }

  return nearestId;
}
