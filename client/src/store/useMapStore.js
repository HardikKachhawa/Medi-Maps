import { create } from 'zustand';
import { calculateClientRoute, DEFAULT_ORIGIN } from '../utils/dijkstra.js';

const useMapStore = create((set, get) => ({
  // Map viewport state
  mapCenter: [500, 500],
  mapZoom: 0,
  activeCategory: null, // null = 'all'

  // Navigation state — initialized with default origin (Main Entrance)
  origin: DEFAULT_ORIGIN, // { x, y, name }
  destination: null,      // { x, y, locationId?, name? }
  currentRoute: null,     // route result object with { route, distanceLabel, etaLabel, ... }
  isNavigating: false,

  // Selected location for detail sheet / photo
  selectedLocation: null,
  activePanel: null, // 'location' | 'route' | 'category' | null
  lightboxPhoto: null, // { url, caption }

  setMapView: (center, zoom) => set({ mapCenter: center, mapZoom: zoom }),

  setActiveCategory: (cat) => set({ activeCategory: cat, activePanel: cat ? 'category' : null }),

  setOrigin: (origin) => {
    const origObj = origin
      ? {
          x: origin.x ?? origin.coords?.x,
          y: origin.y ?? origin.coords?.y,
          name: origin.name || `Point (${Math.round(origin.x)}, ${Math.round(origin.y)})`,
        }
      : DEFAULT_ORIGIN;

    set({ origin: origObj });

    // If destination is already set, recalculate route live!
    const dest = get().destination;
    if (dest) {
      const route = calculateClientRoute(origObj, dest);
      set({ currentRoute: route });
    }
  },

  setDestination: (dest) => {
    if (!dest) {
      set({ destination: null, currentRoute: null, isNavigating: false });
      return;
    }

    const destObj = {
      x: dest.coords?.x ?? dest.x,
      y: dest.coords?.y ?? dest.y,
      locationId: dest._id || dest.locationId,
      name: dest.name || 'Selected Point',
    };

    const orig = get().origin || DEFAULT_ORIGIN;
    const route = calculateClientRoute(orig, destObj);

    set({
      destination: destObj,
      currentRoute: route,
      isNavigating: true,
      activePanel: 'route',
    });
  },

  // Direct 1-click route to a location
  routeToLocation: (location) => {
    const orig = get().origin || DEFAULT_ORIGIN;
    const destObj = {
      x: location.coords?.x ?? location.x,
      y: location.coords?.y ?? location.y,
      locationId: location._id,
      name: location.name,
    };
    const route = calculateClientRoute(orig, destObj);

    set({
      selectedLocation: location,
      destination: destObj,
      currentRoute: route,
      isNavigating: true,
      activePanel: 'route',
    });
  },

  setRoute: (route) => set({ currentRoute: route, isNavigating: !!route }),

  clearRoute: () =>
    set({
      destination: null,
      currentRoute: null,
      isNavigating: false,
      activePanel: null,
    }),

  setSelectedLocation: (location) =>
    set({
      selectedLocation: location,
      activePanel: location ? 'location' : null,
    }),

  clearSelectedLocation: () =>
    set({
      selectedLocation: null,
      activePanel: null,
    }),

  setActivePanel: (panel) => set({ activePanel: panel }),

  openLightbox: (url, caption) => set({ lightboxPhoto: { url, caption } }),
  closeLightbox: () => set({ lightboxPhoto: null }),
}));

export default useMapStore;
