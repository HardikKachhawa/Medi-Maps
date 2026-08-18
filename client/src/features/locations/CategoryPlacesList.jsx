import { useMap } from 'react-leaflet';
import { Navigation, Camera, MapPin, ArrowRight } from 'lucide-react';
import useMapStore from '../../store/useMapStore.js';
import { METERS_PER_PIXEL } from '../../utils/dijkstra.js';

export default function CategoryPlacesList({ locations, categoryName, categoryEmoji, onSelectLocation }) {
  const { origin, routeToLocation, openLightbox, setSelectedLocation } = useMapStore();

  const getDistance = (loc) => {
    if (!origin || !loc.coords) return null;
    const pxDist = Math.hypot(loc.coords.x - origin.x, loc.coords.y - origin.y);
    const meters = Math.round(pxDist * METERS_PER_PIXEL);
    return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`;
  };

  return (
    <div className="category-places-sheet">
      <div className="category-places-header">
        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--neutral-900)' }}>
          {categoryEmoji} {categoryName}
        </div>
        <span className="badge badge-primary">
          {locations.length} {locations.length === 1 ? 'place' : 'places'}
        </span>
      </div>

      {locations.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--neutral-500)' }}>
          No places found in this category.
        </div>
      ) : (
        <div className="category-places-list">
          {locations.map((loc) => {
            const photo = loc.photos?.find((p) => p.isPrimary)?.url || loc.photos?.[0]?.url;
            const dist = getDistance(loc);

            return (
              <div
                key={loc._id}
                className="category-place-card"
                onClick={() => onSelectLocation(loc)}
              >
                {/* Photo thumbnail */}
                {photo ? (
                  <img
                    src={photo}
                    alt={loc.name}
                    className="category-place-thumb"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="category-place-thumb-placeholder">
                    {loc.emoji || categoryEmoji || '📍'}
                  </div>
                )}

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="category-place-title">
                    {loc.emoji ? `${loc.emoji} ` : ''}
                    {loc.name}
                  </div>
                  <div className="category-place-desc">
                    {loc.description || 'Campus building'}
                  </div>

                  {dist && (
                    <div className="category-place-dist">
                      <MapPin size={12} />
                      {dist} from starting point
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="category-place-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ gap: 4, whiteSpace: 'nowrap', padding: '6px 10px', fontSize: 12 }}
                    onClick={() => routeToLocation(loc)}
                    title={`Get directions to ${loc.name}`}
                  >
                    <Navigation size={13} />
                    Route
                  </button>

                  {photo && (
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '6px' }}
                      onClick={() => openLightbox(photo, loc.name)}
                      title="View photo"
                    >
                      <Camera size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
