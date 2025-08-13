

import { useState, useEffect } from 'react';

export type LocationMode = 'auto' | 'manual';

export const useLocation = () => {
  // 🔹 нове: режим і ручний текст
  const [mode, setMode] = useState<LocationMode>('auto');
  const [manualLabel, setManualLabel] = useState('');

  const [location, setLocation] = useState('Detecting...');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (mode === 'manual') {
        //Manual: user-defined location
        setIsLocationLoading(false);
        setLocation(manualLabel.trim() || 'Enter location');
        setCoordinates(null);
        return;
      }

      // Auto: fetch location based on GPS or IP
      setIsLocationLoading(true);
      const { location, coordinates } = await fetchAndFormatLocation();
      if (cancelled) return;
      setLocation(location);
      setCoordinates(coordinates);
      setIsLocationLoading(false);
    };

    run();
    return () => { cancelled = true; };
  }, [mode, manualLabel]); // NEW: run effect when mode or manualLabel changes

  // Return the location state and functions
  return { mode, setMode, manualLabel, setManualLabel, location, coordinates, isLocationLoading };
};

export const formatLocation = async (lat: number, lng: number): Promise<string> => {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
    const data = await response.json();

    // Format as City, Region, Country
    const components = data.address;
    return `${components.city || components.town || components.village || 'Unknown'}, ${components.country}`;
  } catch (error) {
    console.error('Error formatting location:', error);
    return 'Location not available';
  }
};

export const getIpLocation = async (): Promise<{ location: string, coordinates: { lat: number, lng: number } | null }> => {
  try {
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();
    const location = `${data.city}, ${data.region}, ${data.country_name}`;
    const coordinates = data.latitude && data.longitude ? { lat: data.latitude, lng: data.longitude } : null;
    return { location, coordinates };
  } catch (error) {
    console.error('Error getting IP location:', error);
    return { location: 'Location not available', coordinates: null };
  }
};

export const fetchAndFormatLocation = async (): Promise<{ location: string, coordinates: { lat: number, lng: number } | null }> => {
  let location = 'Location not available';
  let coordinates: { lat: number, lng: number } | null = null;

  if (typeof window !== 'undefined' && navigator.geolocation) {
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
      });

      if (position) {
        coordinates = { lat: position.coords.latitude, lng: position.coords.longitude };
        location = await formatLocation(position.coords.latitude, position.coords.longitude);
      }
    } catch (err) {
      console.error('GPS error, falling back to IP location:', err);
      const ipLocationData = await getIpLocation();
      location = ipLocationData.location;
      coordinates = ipLocationData.coordinates;
    }
  } else {
    const ipLocationData = await getIpLocation();
    location = ipLocationData.location;
    coordinates = ipLocationData.coordinates;
  }

  return { location, coordinates };
}; 

