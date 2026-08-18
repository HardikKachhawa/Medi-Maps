import { describe, it, expect } from 'vitest';
import {
  calculateClientRoute,
  findNearestNode,
  DEFAULT_ORIGIN,
  METERS_PER_PIXEL,
  WALKING_SPEED_M_PER_MIN,
} from '../utils/dijkstra.js';

describe('Dijkstra Navigation Engine Tests', () => {
  it('should have a valid default origin at Main Entrance', () => {
    expect(DEFAULT_ORIGIN).toBeDefined();
    expect(DEFAULT_ORIGIN.x).toBe(345);
    expect(DEFAULT_ORIGIN.y).toBe(274);
    expect(DEFAULT_ORIGIN.name).toBe('Main Entrance');
  });

  it('should find the nearest node on the campus road graph', () => {
    const coords = { x: 345, y: 274 };
    const nearest = findNearestNode(coords);
    expect(nearest).toBeInstanceOf(Array);
    expect(nearest.length).toBe(2);
    expect(typeof nearest[0]).toBe('number');
    expect(typeof nearest[1]).toBe('number');
  });

  it('should return null when origin or destination is missing', () => {
    expect(calculateClientRoute(null, { x: 500, y: 500 })).toBeNull();
    expect(calculateClientRoute({ x: 500, y: 500 }, null)).toBeNull();
    expect(calculateClientRoute(null, null)).toBeNull();
  });

  it('should handle same-location routing with 0 distance and 0 min ETA', () => {
    const point = { x: 345, y: 274, name: 'Main Entrance' };
    const result = calculateClientRoute(point, point);

    expect(result).toBeDefined();
    expect(result.sameLocation).toBe(true);
    expect(result.distanceMeters).toBe(0);
    expect(result.distanceLabel).toBe('0 m');
    expect(result.etaMinutes).toBe(0);
    expect(result.etaLabel).toBe('0 min');
  });

  it('should calculate valid shortest path from Main Gate to Block V (CSE)', () => {
    const origin = { x: 345, y: 274, name: 'Main Entrance' };
    const destination = { x: 875, y: 652, name: 'Block V' };

    const result = calculateClientRoute(origin, destination);

    expect(result).toBeDefined();
    expect(result.sameLocation).toBe(false);
    expect(result.route.length).toBeGreaterThan(3);
    expect(result.distanceMeters).toBeGreaterThan(400); // approx ~539m
    expect(result.distanceMeters).toBeLessThan(700);
    expect(result.etaMinutes).toBeGreaterThanOrEqual(5);
    expect(result.distanceLabel).toContain('m');
    expect(result.etaLabel).toContain('min walk');
    expect(result.instructions.length).toBeGreaterThan(1);
    expect(result.origin.name).toBe('Main Entrance');
    expect(result.destination.name).toBe('Block V');
  });

  it('should convert path distance to real meters using calibration ratio (0.75m/px)', () => {
    expect(METERS_PER_PIXEL).toBe(0.75);
    const pixelDistance = 400;
    const realMeters = pixelDistance * METERS_PER_PIXEL;
    expect(realMeters).toBe(300);
  });

  it('should calculate walking speed accurately at 5 km/h (~83.33 m/min)', () => {
    expect(Math.round(WALKING_SPEED_M_PER_MIN)).toBe(83);
    const meters = 250;
    const walkingMinutes = Math.max(1, Math.round(meters / WALKING_SPEED_M_PER_MIN));
    expect(walkingMinutes).toBe(3);
  });
});
