// Complete Dijkstra Routing Engine for Medi Maps
// Calibration: 1 map unit ≈ 0.75 meters, Walking speed ≈ 83.3 m/min (5 km/h)
export const METERS_PER_PIXEL = 0.75;
export const WALKING_SPEED_M_PER_MIN = 83.33;

// Default starting point: Main Entrance / Gate
export const DEFAULT_ORIGIN = {
  x: 345,
  y: 274,
  name: 'Main Entrance',
};

// All 18 mapped roads from the Medi-Caps campus
export const CAMPUS_ROADS = [
  [[343, 271], [466, 333], [434, 408], [429, 416], [416, 454], [396, 462], [325, 570], [293, 626]], // Main
  [[466, 333], [546, 364], [666, 400], [690, 415], [738, 424], [833, 457], [859, 536], [870, 592], [876, 643], [696, 649], [690, 722], [599, 699], [564, 694], [466, 670], [362, 645], [293, 626]], // Loop
  [[466, 333], [622, 294], [671, 294], [716, 322], [666, 400]], // Rd 3
  [[564, 944], [523, 776], [321, 727], [362, 645]], // Rd 4
  [[599, 699], [637, 634], [650, 605], [524, 571], [421, 547], [362, 645]], // Rd 5
  [[696, 649], [637, 634]], // Rd 6
  [[524, 571], [466, 670]], // Rd 7
  [[434, 408], [481, 424], [511, 425], [606, 497], [673, 518], [859, 536]], // Rd 8
  [[546, 364], [511, 425]], // Rd 9
  [[606, 497], [666, 400]], // Rd 10
  [[738, 424], [673, 518]], // Rd 11
  [[606, 497], [456, 466], [416, 454]], // Rd 12
  [[481, 424], [456, 466], [421, 547]], // Rd 13
  [[429, 416], [354, 409]], // Block F driveway
  [[481, 424], [499, 441]],  // Library driveway
  [[429, 416], [336, 434], [396, 462]], // Rd 16: Western Bypass
  [[336, 434], [295, 442], [277, 469], [260, 466], [230, 480], [212, 514], [173, 533], [205, 561], [281, 587]], // Rd 17: Academic Snaking Path
  [[205, 561], [293, 626]], // Rd 18: Top connector back to Main Road
];

// Build adjacency graph & unique node list
const graph = {};
const allNodes = [];

function addEdge(p1, p2) {
  const id1 = `${p1[0]},${p1[1]}`;
  const id2 = `${p2[0]},${p2[1]}`;
  if (!graph[id1]) {
    graph[id1] = {};
    allNodes.push(p1);
  }
  if (!graph[id2]) {
    graph[id2] = {};
    allNodes.push(p2);
  }
  const dist = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
  graph[id1][id2] = dist;
  graph[id2][id1] = dist;
}

CAMPUS_ROADS.forEach((road) => {
  for (let i = 0; i < road.length - 1; i++) {
    addEdge(road[i], road[i + 1]);
  }
});

// Find nearest node on the path network
export function findNearestNode(coords) {
  let nearest = null;
  let minDist = Infinity;
  allNodes.forEach((node) => {
    const d = Math.hypot(node[0] - coords.x, node[1] - coords.y);
    if (d < minDist) {
      minDist = d;
      nearest = node;
    }
  });
  return nearest || [coords.x, coords.y];
}

// Calculate shortest path between any two points {x, y}
export function calculateClientRoute(origin, destination) {
  if (!origin || !destination) return null;

  const origX = Number(origin.x);
  const origY = Number(origin.y);
  const destX = Number(destination.x);
  const destY = Number(destination.y);

  // Same point check
  const straightDist = Math.hypot(origX - destX, origY - destY);
  if (straightDist < 5) {
    return {
      sameLocation: true,
      route: [{ x: origX, y: origY }],
      distanceMeters: 0,
      distanceLabel: '0 m',
      etaMinutes: 0,
      etaLabel: '0 min',
      instructions: ["You are already at your destination."],
      origin: { x: origX, y: origY, name: origin.name || 'Start Point' },
      destination: { x: destX, y: destY, name: destination.name || 'Destination' },
    };
  }

  const startNode = findNearestNode({ x: origX, y: origY });
  const endNode = findNearestNode({ x: destX, y: destY });

  const startId = `${startNode[0]},${startNode[1]}`;
  const endId = `${endNode[0]},${endNode[1]}`;

  const distances = {};
  const prev = {};
  const pq = new Set(Object.keys(graph));

  pq.forEach((node) => {
    distances[node] = Infinity;
  });
  distances[startId] = 0;

  while (pq.size > 0) {
    let curr = null;
    let minD = Infinity;
    pq.forEach((node) => {
      if (distances[node] < minD) {
        minD = distances[node];
        curr = node;
      }
    });

    if (curr === null || curr === endId) break;
    pq.delete(curr);

    for (const neighbor in graph[curr]) {
      const alt = distances[curr] + graph[curr][neighbor];
      if (alt < (distances[neighbor] ?? Infinity)) {
        distances[neighbor] = alt;
        prev[neighbor] = curr;
      }
    }
  }

  const pathStr = [];
  let u = endId;
  if (prev[u] !== undefined || u === startId) {
    while (u !== undefined) {
      pathStr.unshift(u);
      u = prev[u];
    }
  }

  const rawPath = pathStr.map((str) => {
    const [x, y] = str.split(',').map(Number);
    return { x, y };
  });

  // Connect smoothly: Origin -> Road Network -> Destination
  const fullPath = [
    { x: origX, y: origY },
    ...rawPath,
    { x: destX, y: destY },
  ];

  // Calculate total path distance in pixels
  let totalPixelDistance = 0;
  for (let i = 0; i < fullPath.length - 1; i++) {
    totalPixelDistance += Math.hypot(
      fullPath[i + 1].x - fullPath[i].x,
      fullPath[i + 1].y - fullPath[i].y
    );
  }

  const meters = Math.round(totalPixelDistance * METERS_PER_PIXEL);
  const minutes = Math.max(1, Math.round(meters / WALKING_SPEED_M_PER_MIN));

  const distanceLabel = meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`;
  const etaLabel = `~${minutes} min walk`;

  // Generate step directions
  const instructions = [
    `Head from ${origin.name || 'your starting point'} towards the campus walkway`,
  ];
  if (meters > 100) {
    instructions.push(`Follow the paved pedestrian path (~${meters} m)`);
  }
  instructions.push(`Arrive at ${destination.name || 'your destination'}`);

  return {
    sameLocation: false,
    route: fullPath,
    distanceMeters: meters,
    distanceLabel,
    etaMinutes: minutes,
    etaLabel,
    instructions,
    origin: { x: origX, y: origY, name: origin.name || 'Start Point' },
    destination: { x: destX, y: destY, name: destination.name || 'Destination' },
  };
}
