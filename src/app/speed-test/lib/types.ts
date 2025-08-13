export type LocationMode = 'auto' | 'manual';

export interface LocationInfo {
  mode: LocationMode;
  label: string; 
  coordinates?: { lat: number; lng: number } | null;
}

export interface SpeedTestResult {
  download: number;
  upload: number;
  ping: number;
  location: LocationInfo;
}

export interface PastSpeedTestResult {
  id: number;
  location: string;
  download_speed: number;
  upload_speed: number;
  ping: number;
  timestamp: string;
  rating?: number | null; // NEW: optional rating
  location_mode?: 'auto' | 'manual'; // NEW: optional location mode
} 