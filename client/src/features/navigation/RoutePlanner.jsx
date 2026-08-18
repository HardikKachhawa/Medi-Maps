import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpDown, Navigation, X, ChevronDown, ChevronUp, MapPin, Footprints } from 'lucide-react';
import { getLocations } from '../../api/locations.js';
import useMapStore from '../../store/useMapStore.js';
import { calculateClientRoute } from '../../utils/dijkstra.js';

export default function RoutePlanner({ onClose }) {
  const { origin, destination, currentRoute, setOrigin, setDestination, clearRoute, setRoute } = useMapStore();
  const [showInstructions, setShowInstructions] = useState(false);

  const { data: locationsData } = useQuery({
    queryKey: ['all-locations-for-routing'],
    queryFn: () => getLocations({ limit: 100 }),
    staleTime: 1000 * 60 * 10,
  });

  const locations = locationsData?.data?.locations || [];

  const handleOriginChange = (e) => {
    const locId = e.target.value;
    if (locId === 'custom') return;
    const loc = locations.find((l) => l._id === locId);
    if (loc) {
      const newOrigin = { x: loc.coords.x, y: loc.coords.y, name: loc.name };
      setOrigin(newOrigin);
    }
  };

  const handleDestinationChange = (e) => {
    const locId = e.target.value;
    if (!locId) {
      setDestination(null);
      return;
    }
    const loc = locations.find((l) => l._id === locId);
    if (loc) {
      setDestination(loc);
    }
  };

  const handleSwap = () => {
    if (origin && destination) {
      const tempOrig = { ...origin };
      const tempDest = { ...destination };
      setOrigin({ x: tempDest.x, y: tempDest.y, name: tempDest.name });
      setDestination({ x: tempOrig.x, y: tempOrig.y, name: tempOrig.name });
    }
  };

  return (
    <div className="route-planner-container">
      {/* Metrics Card (Distance & Time) */}
      {currentRoute && (
        <div className="route-metrics-card">
          <div className="route-metric-stat">
            <span className="route-metric-icon">🚶</span>
            <div>
              <div className="route-metric-number">{currentRoute.distanceLabel}</div>
              <div className="route-metric-sub">Total Distance</div>
            </div>
          </div>
          <div className="route-metric-divider-v" />
          <div className="route-metric-stat">
            <span className="route-metric-icon">⏱️</span>
            <div>
              <div className="route-metric-number">{currentRoute.etaMinutes} min</div>
              <div className="route-metric-sub">Walking Time</div>
            </div>
          </div>
        </div>
      )}

      {/* Selectors */}
      <div className="route-inputs-box">
        {/* Origin Selector */}
        <div className="route-input-row">
          <span className="route-dot origin-dot">📍</span>
          <div style={{ flex: 1 }}>
            <label className="route-label">Start Point</label>
            <select
              className="route-select"
              value={locations.find((l) => Math.abs(l.coords.x - origin?.x) < 5 && Math.abs(l.coords.y - origin?.y) < 5)?._id || 'custom'}
              onChange={handleOriginChange}
            >
              {locations.map((loc) => (
                <option key={loc._id} value={loc._id}>
                  {loc.emoji || '📍'} {loc.name}
                </option>
              ))}
              <option value="custom">📍 {origin?.name || 'Custom Map Point'}</option>
            </select>
          </div>
        </div>

        {/* Swap Button */}
        <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
          <button
            className="route-swap-icon-btn"
            onClick={handleSwap}
            title="Swap Starting Point and Destination"
            aria-label="Swap points"
          >
            <ArrowUpDown size={15} />
          </button>
        </div>

        {/* Destination Selector */}
        <div className="route-input-row">
          <span className="route-dot dest-dot">🏁</span>
          <div style={{ flex: 1 }}>
            <label className="route-label">Destination</label>
            <select
              className="route-select"
              value={locations.find((l) => Math.abs(l.coords.x - destination?.x) < 5 && Math.abs(l.coords.y - destination?.y) < 5)?._id || (destination ? 'custom' : '')}
              onChange={handleDestinationChange}
            >
              <option value="">Select destination...</option>
              {locations.map((loc) => (
                <option key={loc._id} value={loc._id}>
                  {loc.emoji || '📍'} {loc.name}
                </option>
              ))}
              {destination && !locations.some((l) => Math.abs(l.coords.x - destination.x) < 5 && Math.abs(l.coords.y - destination.y) < 5) && (
                <option value="custom">🏁 {destination.name || 'Custom Map Point'}</option>
              )}
            </select>
          </div>
        </div>
      </div>

      <div style={{ fontSize: '12px', color: 'var(--neutral-500)', textAlign: 'center', margin: '8px 0' }}>
        💡 Tip: You can also tap anywhere on the campus map to update your starting point!
      </div>

      {/* Step by step directions */}
      {currentRoute?.instructions && currentRoute.instructions.length > 0 && (
        <div className="route-instructions-container">
          <button
            className="route-instructions-toggle-btn"
            onClick={() => setShowInstructions(!showInstructions)}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Footprints size={16} />
              Turn-by-turn directions ({currentRoute.instructions.length} steps)
            </span>
            {showInstructions ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showInstructions && (
            <div className="route-instructions-content">
              {currentRoute.instructions.map((step, idx) => (
                <div key={idx} className="route-step-item">
                  <div className="route-step-num">{idx + 1}</div>
                  <div className="route-step-text">{step}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button
          className="btn btn-danger btn-sm"
          style={{ flex: 1 }}
          onClick={() => {
            clearRoute();
            onClose?.();
          }}
        >
          <X size={15} />
          Clear Route
        </button>
      </div>
    </div>
  );
}
