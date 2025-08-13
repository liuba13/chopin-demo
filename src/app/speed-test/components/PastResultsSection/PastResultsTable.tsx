"use client";

import { PastSpeedTestResult } from '../../lib/types';

interface PastResultsTableProps {
  pastResults: PastSpeedTestResult[];
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalResults: number;
  };
  fetchPastResults: (page: number) => void;
  isFetchingPastResults: boolean;
}

// NEW
const renderStars = (val?: number | null) => {
  if (val == null || val < 1) return '—';
  const v = Math.max(1, Math.min(5, Math.round(val)));
  return '★'.repeat(v) + '☆'.repeat(5 - v);
};

export default function PastResultsTable({
  pastResults,
  pagination,
  fetchPastResults,
  isFetchingPastResults
}: PastResultsTableProps) {
  return (
    <div className="table-container">
      <table className="results-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Location</th>
            <th>Download (Mbps)</th>
            <th>Upload (Mbps)</th>
            <th>Ping (ms)</th>
            <th>Rating</th>
            <th>Mode</th>
          </tr>
        </thead>
        <tbody>
          {pastResults.map((result) => (
            <tr key={result.id}>
              <td>{new Date(result.timestamp).toLocaleString()}</td>
              <td>{result.location}</td>
              <td>{result.download_speed.toFixed(2)}</td>
              <td>{result.upload_speed.toFixed(2)}</td>
              <td>{result.ping.toFixed(1)}</td>
              <td>{renderStars(result.rating)}</td>
              <td>{result.location_mode === 'manual' ? 'Manual' : 'Auto'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pagination-controls">
        <button
          onClick={() => fetchPastResults(pagination.page - 1)}
          disabled={pagination.page <= 1 || isFetchingPastResults}
          className="btn"
        >
          Previous
        </button>
        <span>
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button
          onClick={() => fetchPastResults(pagination.page + 1)}
          disabled={pagination.page >= pagination.totalPages || isFetchingPastResults}
          className="btn"
        >
          Next
        </button>
      </div>
    </div>
  );
} 