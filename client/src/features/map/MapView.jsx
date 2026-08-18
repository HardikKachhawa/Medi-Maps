import { Marker, MapContainer, ImageOverlay, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useQuery } from '@tanstack/react-query';
import { getLocations } from '../../api/locations.js';
import useMapStore from '../../store/useMapStore.js';
import LocationMarker from './LocationMarker.jsx';
import RouteLayer from './RouteLayer.jsx';
import MapControls from './MapControls.jsx';

// Fix Leaflet default icon broken by bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CAMPUS_MAP_URL = '/campus_map.jpg';
const BOUNDS = [[0, 0], [1000, 1000]];

// Must live INSIDE MapContainer to access map context
const MapClickHandler = () => {
  const setOrigin = useMapStore((s) => s.setOrigin);
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setOrigin({
        x: lat,
        y: lng,
        name: `Map Point (${Math.round(lat)}, ${Math.round(lng)})`,
      });
    },
  });
  return null;
};

// Pulsing user-location start marker
const OriginMarker = ({ origin }) => {
  if (!origin) return null;
  const icon = L.divIcon({
    className: '',
    html: `
      <div class="user-location-marker" title="Your Start Location">
        <div class="user-location-pulse"></div>
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
  return <Marker position={[origin.x, origin.y]} icon={icon} zIndexOffset={900} />;
};

const MapView = ({ activeCategory = null }) => {
  const { origin, currentRoute, selectedLocation } = useMapStore();

  const { data: locationsData } = useQuery({
    queryKey: ['locations', activeCategory],
    queryFn: () => getLocations({ limit: 100 }),
    staleTime: 1000 * 60 * 5,
  });

  const allLocations = locationsData?.data?.locations || [];

  // Filter locations by active category slug or name (or show all if null/'all')
  const filteredLocations = allLocations.filter((loc) => {
    if (!activeCategory || activeCategory === 'all') return true;
    const catSlug = loc.category?.slug?.toLowerCase();
    const catName = loc.category?.name?.toLowerCase();
    const filter = activeCategory.toLowerCase();

    // Map common aliases (e.g. food/canteen, admin/administration)
    if (filter === 'food' || filter === 'canteen') {
      return catSlug === 'food' || catSlug === 'canteen' || catName === 'food' || catName === 'canteen';
    }
    if (filter === 'admin' || filter === 'administration') {
      return catSlug === 'administration' || catSlug === 'admin' || catName === 'administration';
    }
    if (filter === 'hostel' || filter === 'hostels') {
      return catSlug === 'hostel' || catSlug === 'hostels' || catName === 'hostel';
    }

    return catSlug === filter || catName === filter;
  });

  return (
    <MapContainer
      crs={L.CRS.Simple}
      center={[500, 500]}
      zoom={0}
      minZoom={-2}
      maxZoom={3}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
      attributionControl={false}
    >
      {/* Campus map image overlay */}
      <ImageOverlay url={CAMPUS_MAP_URL} bounds={BOUNDS} />

      {/* Map click → sets origin */}
      <MapClickHandler />

      {/* Floating zoom / reset / locate controls */}
      <MapControls />

      {/* Filtered Location markers */}
      {filteredLocations.map((loc) => (
        <LocationMarker
          key={loc._id}
          location={loc}
          isHighlighted={selectedLocation?._id === loc._id}
        />
      ))}

      {/* Active Route polyline with glow & endpoints */}
      {currentRoute && <RouteLayer route={currentRoute} origin={origin} />}

      {/* Origin dot */}
      {origin && <OriginMarker origin={origin} />}
    </MapContainer>
  );
};

export default MapView;
