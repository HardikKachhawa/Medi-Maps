import { describe, it, expect, beforeEach } from 'vitest';
import useMapStore from '../store/useMapStore.js';
import { DEFAULT_ORIGIN } from '../utils/dijkstra.js';

describe('useMapStore State Management Tests', () => {
  beforeEach(() => {
    useMapStore.getState().clearRoute();
    useMapStore.getState().clearSelectedLocation();
    useMapStore.getState().setActiveCategory(null);
  });

  it('should initialize with default origin at Main Entrance', () => {
    const state = useMapStore.getState();
    expect(state.origin).toEqual(DEFAULT_ORIGIN);
    expect(state.destination).toBeNull();
    expect(state.currentRoute).toBeNull();
    expect(state.isNavigating).toBe(false);
  });

  it('should update origin when setOrigin is called', () => {
    const customPoint = { x: 450, y: 550, name: 'Library Entrance' };
    useMapStore.getState().setOrigin(customPoint);

    const state = useMapStore.getState();
    expect(state.origin.x).toBe(450);
    expect(state.origin.y).toBe(550);
    expect(state.origin.name).toBe('Library Entrance');
  });

  it('should automatically calculate route when setDestination is called', () => {
    const dest = { coords: { x: 875, y: 652 }, name: 'Block V' };
    useMapStore.getState().setDestination(dest);

    const state = useMapStore.getState();
    expect(state.destination).toBeDefined();
    expect(state.destination.name).toBe('Block V');
    expect(state.currentRoute).not.toBeNull();
    expect(state.isNavigating).toBe(true);
    expect(state.activePanel).toBe('route');
  });

  it('should calculate 1-click route when routeToLocation is called', () => {
    const building = {
      _id: 'loc-123',
      name: 'Block G (Library)',
      coords: { x: 499, y: 441 },
    };
    useMapStore.getState().routeToLocation(building);

    const state = useMapStore.getState();
    expect(state.selectedLocation).toEqual(building);
    expect(state.destination.name).toBe('Block G (Library)');
    expect(state.currentRoute).toBeDefined();
    expect(state.currentRoute.route.length).toBeGreaterThan(1);
  });

  it('should clear navigation state when clearRoute is called', () => {
    const dest = { coords: { x: 500, y: 500 }, name: 'Target' };
    useMapStore.getState().setDestination(dest);
    expect(useMapStore.getState().isNavigating).toBe(true);

    useMapStore.getState().clearRoute();
    const state = useMapStore.getState();
    expect(state.destination).toBeNull();
    expect(state.currentRoute).toBeNull();
    expect(state.isNavigating).toBe(false);
  });
});
