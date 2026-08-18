import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Search, X, Navigation, Layers, Compass } from 'lucide-react';
import { searchLocations } from '../api/search.js';
import { getLocations, getLocationById } from '../api/locations.js';
import MapView from '../features/map/MapView.jsx';
import LocationDetails from '../features/locations/LocationDetails.jsx';
import CategoryPlacesList from '../features/locations/CategoryPlacesList.jsx';
import RoutePlanner from '../features/navigation/RoutePlanner.jsx';
import PhotoLightbox from '../features/locations/PhotoLightbox.jsx';
import useMapStore from '../store/useMapStore.js';
import useDebounce from '../hooks/useDebounce.js';

const CATEGORIES = [
  { slug: null,             emoji: '🗺️', name: 'All' },
  { slug: 'academic',       emoji: '🎓', name: 'Academic' },
  { slug: 'administration', emoji: '🏛️', name: 'Admin' },
  { slug: 'hostel',         emoji: '🏠', name: 'Hostel' },
  { slug: 'food',           emoji: '🍔', name: 'Canteen & Food' },
  { slug: 'sports',         emoji: '🏆', name: 'Sports' },
  { slug: 'services',       emoji: '🔧', name: 'Services' },
  { slug: 'parking',        emoji: '🚗', name: 'Parking' },
  { slug: 'religious',      emoji: '🕍', name: 'Temple' },
  { slug: 'landmark',       emoji: '📍', name: 'Landmark' },
];

export default function MapPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    selectedLocation,
    setSelectedLocation,
    clearSelectedLocation,
    activeCategory,
    setActiveCategory,
    destination,
    currentRoute,
    clearRoute,
    activePanel,
    setActivePanel,
    lightboxPhoto,
    closeLightbox,
  } = useMapStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);

  // Sync category param from URL on initial load
  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) {
      setActiveCategory(catParam);
      setActivePanel('category');
    }
  }, [searchParams]);

  // Clean up document body overflow on unmount to avoid blank home screen
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

  const debouncedQ = useDebounce(searchQuery, 300);

  // Direct location deep link
  const locationParam = searchParams.get('location');
  const { data: paramLocData } = useQuery({
    queryKey: ['location', locationParam],
    queryFn: () => getLocationById(locationParam),
    enabled: !!locationParam,
  });

  useEffect(() => {
    if (paramLocData?.data?.location) {
      setSelectedLocation(paramLocData.data.location);
      setActivePanel('location');
    }
  }, [paramLocData]);

  // All locations query
  const { data: allLocationsData } = useQuery({
    queryKey: ['all-locations-map-page'],
    queryFn: () => getLocations({ limit: 100 }),
    staleTime: 1000 * 60 * 5,
  });
  const allLocations = allLocationsData?.data?.locations || [];

  // Search query
  const { data: searchData, isFetching } = useQuery({
    queryKey: ['map-search', debouncedQ],
    queryFn: () => searchLocations(debouncedQ, null, 10),
    enabled: debouncedQ.length >= 2,
  });
  const searchResults = searchData?.data?.results || [];

  // Filter locations for active category sheet
  const categoryLocations = allLocations.filter((loc) => {
    if (!activeCategory || activeCategory === 'all') return true;
    const catSlug = loc.category?.slug?.toLowerCase();
    const catName = loc.category?.name?.toLowerCase();
    const filter = activeCategory.toLowerCase();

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

  const activeCategoryObj = CATEGORIES.find((c) => c.slug === activeCategory) || {
    name: 'All Locations',
    emoji: '🗺️',
  };

  const handleResultClick = (loc) => {
    setSelectedLocation(loc);
    setSearchQuery('');
    setShowResults(false);
    setActivePanel('location');
  };

  const handleCategoryClick = (slug) => {
    if (activeCategory === slug && activePanel === 'category') {
      // Toggle off
      setActiveCategory(null);
      setActivePanel(null);
      setSearchParams({});
    } else {
      setActiveCategory(slug);
      setActivePanel(slug ? 'category' : null);
      if (slug) {
        setSearchParams({ category: slug });
      } else {
        setSearchParams({});
      }
    }
  };

  const handleClosePanel = () => {
    setActivePanel(null);
    clearSelectedLocation();
  };

  return (
    <div className="map-page">
      {/* The Map Canvas */}
      <MapView activeCategory={activeCategory} />

      {/* Top Floating Bar: Back Button + Search Bar */}
      <div className="map-top-bar">
        <button
          className="map-back-btn"
          onClick={() => navigate('/')}
          title="Back to Home"
          aria-label="Back to Home"
        >
          <ArrowLeft size={22} strokeWidth={2.5} />
        </button>

        <div className="map-search-wrap">
          <div className="search-input-wrapper">
            <span className="search-icon">
              {isFetching ? (
                <span className="spinner spinner-sm spinner-primary" />
              ) : (
                <Search size={18} />
              )}
            </span>
            <input
              className="search-input"
              type="text"
              placeholder="Search buildings, labs, departments..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setShowResults(false);
                  setSearchQuery('');
                }
                if (e.key === 'Enter' && searchResults.length > 0) {
                  handleResultClick(searchResults[0]);
                }
              }}
              autoComplete="off"
              aria-label="Search campus"
            />
            {searchQuery && (
              <button
                className="search-clear-btn"
                onClick={() => {
                  setSearchQuery('');
                  setShowResults(false);
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Search dropdown results */}
          {showResults && searchQuery.length >= 2 && (
            <div className="search-results-dropdown">
              {searchResults.length > 0 ? (
                searchResults.map((loc) => (
                  <div
                    key={loc._id}
                    className="search-result-item"
                    onClick={() => handleResultClick(loc)}
                  >
                    <div className="search-result-emoji">
                      {loc.emoji || loc.category?.emoji || '📍'}
                    </div>
                    <div className="search-result-info">
                      <div className="search-result-name">{loc.name}</div>
                      <div className="search-result-desc">{loc.description}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="search-empty">No locations found for "{searchQuery}"</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category Filter Pills (Horizontal Scroll Bar) */}
      <div className="map-filter-bar">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.slug || (!activeCategory && cat.slug === null);
          return (
            <button
              key={cat.slug || 'all'}
              className={`filter-chip ${isActive ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat.slug)}
            >
              <span style={{ marginRight: 4 }}>{cat.emoji}</span>
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Floating Bottom Quick Action: Directions Button */}
      {activePanel === null && (
        <div className="map-floating-bottom-actions">
          <button
            className="btn btn-primary btn-lg"
            style={{
              boxShadow: 'var(--shadow-xl)',
              borderRadius: 'var(--radius-full)',
              padding: '12px 24px',
              fontWeight: 700,
              gap: 8,
            }}
            onClick={() => setActivePanel('route')}
          >
            <Navigation size={18} />
            {currentRoute ? `Route: ${currentRoute.distanceLabel} (${currentRoute.etaMinutes} min)` : 'Get Directions'}
          </button>
        </div>
      )}

      {/* Panel 1: Category Places List Sheet */}
      {activePanel === 'category' && activeCategory && (
        <SidePanel
          title={`${activeCategoryObj.emoji} ${activeCategoryObj.name} Places`}
          onClose={handleClosePanel}
        >
          <CategoryPlacesList
            locations={categoryLocations}
            categoryName={activeCategoryObj.name}
            categoryEmoji={activeCategoryObj.emoji}
            onSelectLocation={(loc) => {
              setSelectedLocation(loc);
              setActivePanel('location');
            }}
          />
        </SidePanel>
      )}

      {/* Panel 2: Location Details Sheet */}
      {activePanel === 'location' && selectedLocation && (
        <SidePanel title={selectedLocation.name} onClose={handleClosePanel}>
          <LocationDetails
            location={selectedLocation}
            onClose={handleClosePanel}
          />
        </SidePanel>
      )}

      {/* Panel 3: Route Planner / Directions Sheet */}
      {activePanel === 'route' && (
        <SidePanel
          title="Campus Directions & Route"
          onClose={handleClosePanel}
        >
          <RoutePlanner onClose={handleClosePanel} />
        </SidePanel>
      )}

      {/* Global Photo Lightbox Modal */}
      {lightboxPhoto && (
        <PhotoLightbox
          src={lightboxPhoto.url}
          caption={lightboxPhoto.caption}
          onClose={closeLightbox}
        />
      )}
    </div>
  );
}

// Side Panel / Mobile Bottom Sheet Component
function SidePanel({ title, onClose, children }) {
  return (
    <>
      <div
        className="bottom-sheet-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="bottom-sheet open" role="dialog" aria-label={title}>
        <div className="bottom-sheet-handle">
          <div className="bottom-sheet-handle-bar" />
        </div>
        <div className="bottom-sheet-header">
          <h2 className="bottom-sheet-title">{title}</h2>
          <button
            className="bottom-sheet-close"
            onClick={onClose}
            aria-label="Close panel"
          >
            <X size={18} />
          </button>
        </div>
        <div className="bottom-sheet-body">{children}</div>
      </div>
    </>
  );
}
