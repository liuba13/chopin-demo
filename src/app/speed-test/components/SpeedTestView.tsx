

"use client";

import { useState } from 'react';
import { useAddress } from '@chopinframework/react';
import { useLocation } from '../lib/location';
import SpeedTestRunner from './SpeedTestRunner';
import PastResultsSection from './PastResultsSection';

export default function SpeedTestView() {
  // NEW: use custom hooks for location and address
  const { mode, setMode, manualLabel, setManualLabel, location, coordinates, isLocationLoading } = useLocation();

  const { address: chopinAddress, login } = useAddress();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSubmissionComplete = () => setRefreshKey(prevKey => prevKey + 1);

  return (
    <>
      <div className="card location-bar">
        <div className="flex items-center gap-3">
          <p className="location-label">Location:</p>

          {mode === 'manual' ? (
            <input
              className="location-text"
              placeholder="e.g., Kyiv, Unit City"
              value={manualLabel}
              onChange={(e) => setManualLabel(e.target.value)}
            />
          ) : (
            <p className="location-text">{isLocationLoading ? 'Determining...' : location}</p>
          )}

          {/* NEW: Show coordinates if available */}
          <div className="ml-3 text-sm" role="radiogroup" aria-label="Location mode">
            <label>
              <input type="radio" name="locmode" checked={mode === 'auto'} onChange={() => setMode('auto')} /> Auto
            </label>
            <label className="ml-2">
              <input type="radio" name="locmode" checked={mode === 'manual'} onChange={() => setMode('manual')} /> Manual
            </label>
          </div>
        </div>
      </div>

      {!chopinAddress ? (
        <div className="card login-prompt">
          <h2>Please Log In to Continue</h2>
          <p>You need to connect your Chopin wallet to perform a speed test.</p>
          <button onClick={login} className="btn btn-green login-button">Login with Chopin</button>
        </div>
      ) : (
        <SpeedTestRunner
          location={mode === 'manual' ? (manualLabel || 'Enter location') : location}
          coordinates={mode === 'manual' ? null : coordinates}
          onSubmissionComplete={handleSubmissionComplete}
          locationMode={mode}    // NEW
        />
      )}

      {chopinAddress && <PastResultsSection key={refreshKey} coordinates={coordinates} />}
    </>
  );
}