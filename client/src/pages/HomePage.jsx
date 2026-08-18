import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, X, User, LogOut, Settings, Compass, Navigation } from 'lucide-react';
import { searchLocations } from '../api/search.js';
import useAuthStore from '../store/useAuthStore.js';
import useMapStore from '../store/useMapStore.js';
import useDebounce from '../hooks/useDebounce.js';

const HERO_BG = '/medicaps_home.jpg';

const CATEGORIES = [
  { slug: 'academic',       emoji: '🎓', name: 'Academic' },
  { slug: 'administration', emoji: '🏛️', name: 'Admin' },
  { slug: 'hostel',         emoji: '🏠', name: 'Hostel' },
  { slug: 'food',           emoji: '🍔', name: 'Canteen & Food' },
  { slug: 'parking',        emoji: '🚗', name: 'Parking' },
  { slug: 'sports',         emoji: '🏆', name: 'Sports' },
  { slug: 'services',       emoji: '🔧', name: 'Services' },
  { slug: 'religious',      emoji: '🕍', name: 'Temple' },
  { slug: 'landmark',       emoji: '📍', name: 'Landmark' },
  { slug: 'medical',        emoji: '🏥', name: 'Medical' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, clearUser } = useAuthStore();
  const { setSelectedLocation, setActiveCategory } = useMapStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const debouncedQ = useDebounce(searchQuery, 300);

  const { data: searchData, isFetching } = useQuery({
    queryKey: ['home-search', debouncedQ],
    queryFn: () => searchLocations(debouncedQ, null, 8),
    enabled: debouncedQ.length >= 2,
  });

  const results = searchData?.data?.results || [];

  const handleResultClick = (loc) => {
    setSelectedLocation(loc);
    setSearchQuery('');
    setShowResults(false);
    navigate(`/map?location=${loc._id}`);
  };

  const handleCategoryClick = (slug) => {
    setActiveCategory(slug);
    navigate(`/map?category=${slug}`);
  };

  return (
    <div
      className="home-page"
      style={{ backgroundImage: `url(${HERO_BG})` }}
    >
      <div className="home-overlay" />

      {/* Navbar */}
      <nav className="home-navbar">
        <div className="home-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          Medi<span>Maps</span> 🗺️
        </div>
        <div className="home-nav-actions">
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-sm"
                style={{
                  background: 'rgba(255,255,255,0.18)',
                  color: 'white',
                  backdropFilter: 'blur(8px)',
                  border: '1.5px solid rgba(255,255,255,0.3)',
                  gap: 6,
                }}
                onClick={() => setShowUserMenu((v) => !v)}
              >
                <User size={15} />
                {user?.name?.split(' ')[0]}
              </button>
              {showUserMenu && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '115%',
                    background: 'white',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-xl)',
                    minWidth: 180,
                    overflow: 'hidden',
                    zIndex: 100,
                  }}
                >
                  {isAdmin && (
                    <button
                      className="btn btn-ghost btn-full"
                      style={{
                        justifyContent: 'flex-start',
                        borderRadius: 0,
                        padding: 'var(--sp-3) var(--sp-4)',
                      }}
                      onClick={() => navigate('/admin')}
                    >
                      <Settings size={15} /> Admin Panel
                    </button>
                  )}
                  <button
                    className="btn btn-ghost btn-full"
                    style={{
                      justifyContent: 'flex-start',
                      borderRadius: 0,
                      padding: 'var(--sp-3) var(--sp-4)',
                      color: 'var(--error)',
                    }}
                    onClick={() => {
                      clearUser();
                      setShowUserMenu(false);
                    }}
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              className="btn btn-sm"
              style={{
                background: 'rgba(255,255,255,0.18)',
                color: 'white',
                backdropFilter: 'blur(8px)',
                border: '1.5px solid rgba(255,255,255,0.3)',
                fontWeight: 600,
              }}
              onClick={() => navigate('/login')}
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="home-hero">
        <h1 className="home-title">Medi Maps</h1>
        <p className="home-tagline">
          Find your way around Medi-Caps campus — fast, easy, and accurate.
        </p>

        {/* Global Search Bar */}
        <div className="home-search-wrap">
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
              placeholder="Search buildings, departments, facilities, labs..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results.length > 0) {
                  handleResultClick(results[0]);
                }
                if (e.key === 'Escape') setShowResults(false);
              }}
              aria-label="Search campus locations"
              autoComplete="off"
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

          {/* Results dropdown */}
          {showResults && searchQuery.length >= 2 && (
            <div className="search-results-dropdown">
              {results.length > 0 ? (
                results.map((loc) => (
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

        {/* Action Buttons */}
        <div className="home-actions">
          <button
            className="btn btn-xl"
            style={{
              background: '#007bff',
              color: 'white',
              fontWeight: 800,
              boxShadow: '0 6px 20px rgba(0, 123, 255, 0.4)',
              gap: 8,
            }}
            onClick={() => navigate('/map')}
          >
            <MapPin size={22} />
            Open Map 🗺️
          </button>
          <button
            className="btn btn-xl btn-outline"
            style={{
              borderColor: 'rgba(255,255,255,0.7)',
              color: 'white',
              fontWeight: 700,
              gap: 8,
            }}
            onClick={() => navigate('/map')}
          >
            <Compass size={22} />
            Explore Campus
          </button>
        </div>
      </section>

      {/* Category Grid Section */}
      <section className="home-categories">
        <p className="home-categories-title">BROWSE BY CATEGORY</p>
        <div className="category-grid">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              className="category-chip"
              onClick={() => handleCategoryClick(cat.slug)}
            >
              <span className="category-emoji">{cat.emoji}</span>
              {cat.name}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
