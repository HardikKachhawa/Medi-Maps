import { useEffect } from 'react';
import { Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

const ROUTE_COLOR = '#FFE600';
const ROUTE_WEIGHT = 6;

const startIcon = L.divIcon({
  className: '',
  html: `<div style="font-size:30px;filter:drop-shadow(0 4px 6px rgba(0,0,0,0.6));cursor:pointer;">📍</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const endIcon = L.divIcon({
  className: '',
  html: `<div style="font-size:30px;filter:drop-shadow(0 4px 6px rgba(0,0,0,0.6));cursor:pointer;">🏁</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

export default function RouteLayer({ route, origin }) {
  const map = useMap();

  const positions = route?.route?.map((p) => [p.x, p.y]) || [];
  const startPoint = route?.origin || origin;
  const destPoint = route?.destination;

  // Auto-fit route bounds when a new route is drawn
  useEffect(() => {
    if (positions.length > 1) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [80, 80], maxZoom: 2, duration: 1 });
    }
  }, [route, map]);

  if (!route || positions.length < 2) return null;

  return (
    <>
      {/* Glow shadow layer underneath */}
      <Polyline
        positions={positions}
        pathOptions={{
          color: '#FFB800',
          weight: ROUTE_WEIGHT + 6,
          opacity: 0.3,
          lineCap: 'round',
          lineJoin: 'round',
        }}
      />

      {/* Main bright yellow dashed polyline */}
      <Polyline
        positions={positions}
        pathOptions={{
          color: ROUTE_COLOR,
          weight: ROUTE_WEIGHT,
          opacity: 0.95,
          dashArray: '10, 10',
          lineCap: 'round',
          lineJoin: 'round',
        }}
      />

      {/* Origin Marker */}
      {startPoint && (
        <Marker position={[startPoint.x, startPoint.y]} icon={startIcon}>
          <Popup>
            <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 700 }}>
              📍 Start: {startPoint.name || 'Your Location'}
            </div>
          </Popup>
        </Marker>
      )}

      {/* Destination Marker */}
      {destPoint && (
        <Marker position={[destPoint.x, destPoint.y]} icon={endIcon}>
          <Popup>
            <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 700 }}>
              🏁 Destination: {destPoint.name || 'Goal'}
            </div>
          </Popup>
        </Marker>
      )}
    </>
  );
}
