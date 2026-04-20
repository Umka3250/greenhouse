import { useState } from 'react';
import { useHouses } from '../hooks/useHouses';
import PropertyCard from '../components/PropertyCard';
import Filters from '../components/Filters';

const DEFAULT_FILTERS = { maxPrice: 500, amenities: [], guests: 0, minRating: 0 };

export default function Catalog() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { houses, loading } = useHouses(filters);

  return (
    <div className="catalog-layout">
      <button className="filters-toggle" onClick={() => setFiltersOpen(o => !o)}>
        {filtersOpen ? '✕ Close filters' : '⚙ Filters'}
      </button>

      <div className={`filters-drawer ${filtersOpen ? 'filters-drawer--open' : ''}`}>
        <Filters filters={filters} onChange={setFilters} />
      </div>

      <main className="catalog-main">
        <div className="catalog-header">
          <h1 className="catalog-title">Eco stays</h1>
          {!loading && (
            <span className="catalog-count">{houses.length} place{houses.length !== 1 ? 's' : ''} found</span>
          )}
        </div>

        {loading ? (
          <div className="grid-skeleton">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        ) : houses.length ? (
          <div className="cards-grid">
            {houses.map(h => <PropertyCard key={h.id} house={h} />)}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🌿</div>
            <p>No places match your filters.</p>
            <button className="btn-outline" onClick={() => setFilters(DEFAULT_FILTERS)}>Clear filters</button>
          </div>
        )}
      </main>
    </div>
  );
}
