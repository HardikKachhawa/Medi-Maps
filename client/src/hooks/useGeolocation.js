import { useState, useCallback } from 'react';

const useGeolocation = () => {
  const [coords, setCoords] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Convert browser lat/lng to campus coordinate space.
        // Since GPS won't align to a custom campus map, we expose the
        // raw interface and let the app calibrate if needed.
        setCoords({
          x: latitude * 1000,
          y: longitude * 1000,
          rawLat: latitude,
          rawLng: longitude,
        });
        setIsLoading(false);
      },
      (err) => {
        let message = 'Unable to retrieve your location.';
        if (err.code === err.PERMISSION_DENIED)
          message = 'Location permission denied.';
        else if (err.code === err.POSITION_UNAVAILABLE)
          message = 'Location information unavailable.';
        else if (err.code === err.TIMEOUT)
          message = 'Location request timed out.';
        setError(message);
        setIsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  }, []);

  return { coords, error, isLoading, requestLocation };
};

export default useGeolocation;
