import { useMemo } from 'react';
import { Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import useMapStore from '../../store/useMapStore.js';

// Category slug → emoji mapping
const CATEGORY_EMOJI = {
  academic:       '🎓',
  administration: '🏛️',
  administrative: '🏛️',
  hostel:         '🏠',
  canteen:        '🍽️',
  cafeteria:      '☕',
  food:           '🍔',
  sports:         '⚽',
  medical:        '🏥',
  library:        '📚',
  parking:        '🅿️',
  lab:            '🔬',
  auditorium:     '🎭',
  gym:            '🏋️',
  services:       '🔧',
  religious:      '🕍',
  landmark:       '📍',
  default:        '📍',
};

const getEmoji = (location) => {
  if (location.emoji) return location.emoji;
  if (location.category?.emoji) return location.category.emoji;
  const slug = location.category?.slug?.toLowerCase();
  if (slug && CATEGORY_EMOJI[slug]) return CATEGORY_EMOJI[slug];
  const name = location.category?.name?.toLowerCase();
  if (name && CATEGORY_EMOJI[name]) return CATEGORY_EMOJI[name];
  return CATEGORY_EMOJI.default;
};

const LocationMarker = ({ location, isHighlighted }) => {
  const map = useMap();
  const { setSelectedLocation, routeToLocation, openLightbox } = useMapStore();

  const x = location.coords?.x ?? location.x ?? 500;
  const y = location.coords?.y ?? location.y ?? 500;
  const emoji = getEmoji(location);
  const photo = location.photos?.find((p) => p.isPrimary)?.url || location.photos?.[0]?.url;

  const icon = useMemo(() => {
    const size = isHighlighted ? 44 : 36;
    const bg = isHighlighted ? 'var(--accent)' : 'var(--primary)';
    return L.divIcon({
      className: '',
      html: `
        <div class="location-marker ${isHighlighted ? 'highlighted' : ''}"
             style="width:${size}px;height:${size}px;background:${bg};">
          <div class="location-marker-inner" style="font-size:${isHighlighted ? 17 : 14}px;">
            ${emoji}
          </div>
        </div>
      `,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  }, [emoji, isHighlighted]);

  const handleMarkerClick = () => {
    setSelectedLocation(location);
  };

  const handleRouteClick = (e) => {
    e.stopPropagation();
    routeToLocation(location);
  };

  const handlePhotoClick = (e) => {
    e.stopPropagation();
    if (photo) {
      openLightbox(photo, location.name);
    }
  };

  return (
    <Marker
      position={[x, y]}
      icon={icon}
      eventHandlers={{ click: handleMarkerClick }}
      zIndexOffset={isHighlighted ? 1000 : 0}
    >
      <Popup className="campus-popup" autoPan={true}>
        <div style={{ textAlign: 'center', minWidth: 160, padding: '4px' }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--neutral-900)' }}>
            {emoji} {location.name}
          </div>
          <div style={{ fontSize: 12, color: 'var(--neutral-500)', margin: '4px 0 8px 0', lineHeight: 1.4 }}>
            {location.description || location.category?.name}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button
              className="btn btn-primary btn-sm"
              style={{ width: '100%', fontSize: 12, padding: '6px 12px' }}
              onClick={handleRouteClick}
            >
              Take Me Here 🚶
            </button>

            {photo && (
              <button
                className="btn btn-accent btn-sm"
                style={{ width: '100%', fontSize: 12, padding: '6px 12px' }}
                onClick={handlePhotoClick}
              >
                View Photo 📸
              </button>
            )}
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

export default LocationMarker;
