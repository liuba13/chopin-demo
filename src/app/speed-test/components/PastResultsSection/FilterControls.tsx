"use client";

interface FilterControlsProps {
  filterMode: 'location' | 'radius';
  setFilterMode: (mode: 'location' | 'radius') => void;
  filterLocation: string;
  setFilterLocation: (location: string) => void;
  radius: number;
  setRadius: (radius: number) => void;
  coordinates: { lat: number, lng: number } | null;
  showMyResults: boolean;
  setShowMyResults: (show: boolean) => void;
  handleFilterChange: () => void;
  isFetchingPastResults: boolean;
  ratingMin: number | null;                    // NEW
  setRatingMin: (v: number | null) => void;    // NEW
}

export default function FilterControls({
  filterMode,
  setFilterMode,
  filterLocation,
  setFilterLocation,
  radius,
  setRadius,
  coordinates,
  showMyResults,
  setShowMyResults,
  handleFilterChange,
  isFetchingPastResults,
  ratingMin,                                    // NEW
  setRatingMin,                                 // NEW
}: FilterControlsProps) {
  return (
    <div className="filter-controls-container">
      <div className="filter-group">
        <p className="filter-group-label">Filter by:</p>
        <select
          value={filterMode}
          onChange={(e) => setFilterMode(e.target.value as 'location' | 'radius')}
          className="select-field"
        >
          <option value="location">Name</option>
          <option value="radius">Radius</option>
        </select>

        {filterMode === 'location' ? (
          <input
            type="text"
            placeholder="e.g., Brazil"
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="input-field location-input"
          />
        ) : (
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="select-field"
            //disabled={!coordinates}
          >
            <option value={5}>5 km</option>
            <option value={25}>25 km</option>
            <option value={100}>100 km</option>
            <option value={500}>500 km</option>
          </select>
        )}
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={showMyResults}
          onChange={(e) => setShowMyResults(e.target.checked)}
          className="checkbox"
        />
        <span className="checkbox-text">My Results</span>
      </label>

      <div className="filter-item">
        <label className="filter-label">Rating:</label>
        <select
          value={ratingMin ?? ''}
          onChange={(e) => setRatingMin(e.target.value ? Number(e.target.value) : null)}
          className="select-field"
        >
          <option value=''>Any</option>
          <option value={5}>5+</option>
          <option value={4}>4+</option>
          <option value={3}>3+</option>
          <option value={2}>2+</option>
          <option value={1}>1+</option>
        </select>
      </div>

      <button
        onClick={handleFilterChange}
        className="btn btn-primary"
        disabled={isFetchingPastResults || (filterMode === 'radius' && !coordinates)}
      >
        {isFetchingPastResults ? 'Searching...' : 'Search'}
      </button>
    </div>
  );
} 