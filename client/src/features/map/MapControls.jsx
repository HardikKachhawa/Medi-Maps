import { useMap } from 'react-leaflet';
import { ZoomIn, ZoomOut, Locate, Home } from 'lucide-react';
import useMapStore from '../../store/useMapStore.js';
import toast from 'react-hot-toast';

export default function MapControls() {
  const map = useMap();
  const setOrigin = useMapStore((s) => s.setOrigin);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported. Tap the map to set your start point.');
      return;
    }
    toast.loading('Getting your location...', { id: 'locate' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        toast.dismiss('locate');
        // GPS won't align to a custom map — show a message and let user click manually
        toast('GPS works best on real maps. Tap the map to set your start.', {
          icon: '📍',
          duration: 4000,
        });
      },
      () => {
        toast.dismiss('locate');
        toast.error('Location access denied. Tap the map to set your start point.');
      },
      { timeout: 5000 }
    );
  };

  return (
    <div className="map-controls">
      <button
        className="map-control-btn"
        onClick={() => map.zoomIn()}
        aria-label="Zoom in"
        title="Zoom in"
      >
        <ZoomIn size={18} />
      </button>
      <button
        className="map-control-btn"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        title="Zoom out"
      >
        <ZoomOut size={18} />
      </button>

      <div className="map-control-divider" />

      <button
        className="map-control-btn"
        onClick={handleLocateMe}
        aria-label="Locate me"
        title="Use my location"
      >
        <Locate size={18} />
      </button>

      <button
        className="map-control-btn"
        onClick={() => map.flyTo([500, 500], 0, { duration: 1 })}
        aria-label="Reset view"
        title="Reset campus view"
      >
        <Home size={18} />
      </button>
    </div>
  );
}
