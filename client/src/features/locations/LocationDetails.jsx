import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigation, Bookmark, BookmarkCheck, Share2, Camera, MapPin, X, Footprints } from 'lucide-react';
import { getNearbyLocations } from '../../api/locations.js';
import { checkFavorite, addFavorite, removeFavorite } from '../../api/favorites.js';
import useMapStore from '../../store/useMapStore.js';
import useAuthStore from '../../store/useAuthStore.js';
import toast from 'react-hot-toast';
import { METERS_PER_PIXEL } from '../../utils/dijkstra.js';

const STATUS_LABELS = {
  active: { label: 'Open', cls: 'badge-active' },
  closed: { label: 'Closed', cls: 'badge-closed' },
  maintenance: { label: 'Maintenance', cls: 'badge-maintenance' },
  restricted: { label: 'Restricted', cls: 'badge-warning' },
  temporarily_closed: { label: 'Temp. Closed', cls: 'badge-closed' },
};

export default function LocationDetails({ location, onClose }) {
  const { origin, routeToLocation, openLightbox } = useMapStore();
  const { isAuthenticated } = useAuthStore();
  const qc = useQueryClient();

  const primaryPhoto = location.photos?.find((p) => p.isPrimary)?.url || location.photos?.[0]?.url;
  const status = STATUS_LABELS[location.status] || { label: location.status, cls: 'badge-neutral' };

  // Calculate straight line distance from current origin
  const straightDistance = origin && location.coords
    ? Math.round(Math.hypot(location.coords.x - origin.x, location.coords.y - origin.y) * METERS_PER_PIXEL)
    : null;

  // Nearby locations query
  const { data: nearbyData } = useQuery({
    queryKey: ['nearby', location._id],
    queryFn: () => getNearbyLocations(location._id, 180),
    enabled: !!location._id,
  });
  const nearby = nearbyData?.data?.nearby || [];

  // Favorites query
  const { data: favData } = useQuery({
    queryKey: ['fav-check', location._id],
    queryFn: () => checkFavorite(location._id),
    enabled: isAuthenticated && !!location._id,
  });
  const isFav = favData?.data?.isFavorite || false;

  const favMutation = useMutation({
    mutationFn: () => (isFav ? removeFavorite(location._id) : addFavorite(location._id)),
    onSuccess: () => {
      qc.invalidateQueries(['fav-check', location._id]);
      qc.invalidateQueries(['favorites']);
      toast.success(isFav ? 'Removed from favorites' : 'Added to favorites');
    },
  });

  const handleNavigate = () => {
    routeToLocation(location);
  };

  const handleShare = () => {
    const url = `${window.location.origin}/map?location=${location._id}`;
    navigator.clipboard.writeText(url).then(() => toast.success('Link copied!'));
  };

  return (
    <div className="location-details-view">
      {/* Primary Photo Banner */}
      {primaryPhoto ? (
        <div
          className="location-photo-container"
          onClick={() => openLightbox(primaryPhoto, location.name)}
        >
          <img
            src={primaryPhoto}
            alt={location.name}
            className="location-photo"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span className="location-photo-badge">
            <Camera size={14} /> Click to enlarge
          </span>
        </div>
      ) : (
        <div className="location-photo-placeholder">
          {location.emoji || location.category?.emoji || '🏛️'}
        </div>
      )}

      {/* Header Info */}
      <div style={{ marginBottom: 'var(--sp-4)' }}>
        <div className="flex items-center gap-2" style={{ marginBottom: 'var(--sp-2)', flexWrap: 'wrap' }}>
          <span className={`badge ${status.cls}`}>{status.label}</span>
          {location.category && (
            <span className="badge badge-primary">
              {location.category.emoji} {location.category.name}
            </span>
          )}
          {straightDistance !== null && (
            <span className="badge badge-neutral" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Footprints size={12} />
              {straightDistance >= 1000 ? `${(straightDistance / 1000).toFixed(1)} km` : `${straightDistance} m`} away
            </span>
          )}
        </div>

        <h2 className="location-name">{location.name}</h2>
        <p className="location-description">{location.description}</p>
      </div>

      {/* Primary Big "Take Me Here" Button */}
      <button
        className="btn btn-primary btn-full btn-lg"
        style={{ marginBottom: 'var(--sp-3)', fontWeight: 700, fontSize: 16 }}
        onClick={handleNavigate}
      >
        <Navigation size={18} />
        Take Me Here 🚶
      </button>

      {/* Secondary Actions */}
      <div className="location-actions" style={{ marginBottom: 'var(--sp-5)' }}>
        <button
          className={`location-action-btn ${isFav ? 'active' : ''}`}
          onClick={() =>
            isAuthenticated ? favMutation.mutate() : toast.error('Log in to save favorites')
          }
        >
          {isFav ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          {isFav ? 'Saved' : 'Save'}
        </button>

        <button className="location-action-btn" onClick={handleShare}>
          <Share2 size={18} />
          Share
        </button>

        {primaryPhoto && (
          <button
            className="location-action-btn"
            onClick={() => openLightbox(primaryPhoto, location.name)}
          >
            <Camera size={18} />
            Photo
          </button>
        )}
      </div>

      {/* Nearby Places */}
      {nearby.length > 0 && (
        <div className="nearby-section">
          <p className="nearby-section-title">Nearby Buildings & Facilities</p>
          <div className="nearby-list">
            {nearby.slice(0, 5).map((loc) => {
              const distMeters = Math.round(loc.distance * METERS_PER_PIXEL);
              return (
                <div
                  key={loc._id}
                  className="nearby-item"
                  onClick={() => routeToLocation(loc)}
                >
                  <div className="nearby-item-icon">
                    {loc.emoji || loc.category?.emoji || '📍'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="nearby-item-name">{loc.name}</div>
                    <div className="nearby-item-dist">
                      {distMeters >= 1000 ? `${(distMeters / 1000).toFixed(1)} km` : `${distMeters} m`} away
                    </div>
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ padding: 4 }}>
                    <Navigation size={14} color="var(--primary)" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
