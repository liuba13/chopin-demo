"use client";

import { SpeedTestResult } from '../../lib/types';

interface ResultsDisplayProps {
  speedTestResults: SpeedTestResult;
  setSpeedTestResults: (results: null) => void;
  setIsTestRunning: (isRunning: boolean) => void;
  setSubmissionMessage: (message: null) => void;
  setIframeKey: (key: number) => void;
  handleSubmit: () => void;
  isSubmitting: boolean;
  submissionMessage: string | null;
  locationMode: 'auto' | 'manual';                  // NEW
  coordinates: { lat: number; lng: number } | null; // NEW
  rating: number | null;                                // NEW
  setRating: (v: number | null) => void;                // NEW
}

export default function ResultsDisplay({
  speedTestResults,
  setSpeedTestResults,
  setIsTestRunning,
  setSubmissionMessage,
  setIframeKey,
  handleSubmit,
  isSubmitting,
  submissionMessage,
  locationMode,                                        // NEW
  coordinates,                                         // NEW
  rating,                 // NEW
  setRating,              // NEW
  }: ResultsDisplayProps) {


  // NEW: Check if we can submit based on location mode and coordinates
  const canSubmit = !isSubmitting && (locationMode === 'manual' || !!coordinates);   // NEW

  return (
    <div className="results-display-container">
      <p>Download Speed: {speedTestResults.download.toFixed(2)} Mbps</p>
      <p>Upload Speed: {speedTestResults.upload.toFixed(2)} Mbps</p>
      <p>Ping: {speedTestResults.ping.toFixed(1)} ms</p>

{/* ⭐ Star rating (1–5) */}
  <div
    className="rating-stars"
    role="radiogroup"
    aria-label="Rate Wi-Fi (1–5)"
    style={{ margin: '8px 0' }}
  >
    {[1, 2, 3, 4, 5].map(n => (
      <button
        key={n}
        type="button"
        onClick={() => setRating(n)}
        aria-pressed={rating === n}
        aria-label={`${n} star${n > 1 ? 's' : ''}`}
        title={`${n} / 5`}
        style={{
          background: 'none',
          border: 'none',
          fontSize: '1.6rem',
          cursor: 'pointer',
          lineHeight: 1,
          padding: '0 .2rem'
        }}
      >
        {n <= (rating ?? 0) ? '★' : '☆'}
      </button>
    ))}

    {rating !== null && (
      <button
        type="button"
        onClick={() => setRating(null)}
        title="Clear rating"
        style={{
          marginLeft: '0.5rem',
          fontSize: '.9rem',
          border: '1px solid #ccc',
          borderRadius: 4,
          padding: '2px 6px',
          background: 'transparent',
          cursor: 'pointer'
        }}
      >
        Clear
      </button>
    )}
  </div>

      <div className="buttons-container">
        <div className="buttons-row">
          <button
            onClick={() => {
              setSpeedTestResults(null);
              setIsTestRunning(false);
              setSubmissionMessage(null);
              setIframeKey(Date.now()); // Reload iframe
              setRating(null);  // NEW: Reset rating
            }}
            className="btn btn-primary"
          >
            Test Again
          </button>
          <button
            onClick={handleSubmit}
            className="btn btn-secondary"
            // disabled={isSubmitting}
            disabled={!canSubmit}         // NEW: Disable if not ready to submit
          >
            {isSubmitting ? 'Submitting...' : 'Submit Results'}
          </button>
        </div>
        {submissionMessage && (
          <div className={`submission-message ${submissionMessage.startsWith('Error') ? 'submission-error' : 'submission-success'}`}>
            {submissionMessage}
          </div>
        )}
      </div>
    </div>
  );
} 