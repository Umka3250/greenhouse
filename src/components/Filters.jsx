import { AMENITY_LABELS } from '../data/houses';

const AMENITY_KEYS = Object.keys(AMENITY_LABELS);

export default function Filters({ filters, onChange }) {
  const toggleAmenity = (key) => {
    const next = filters.amenities.includes(key)
      ? filters.amenities.filter(a => a !== key)
      : [...filters.amenities, key];
    onChange({ ...filters, amenities: next });
  };

  return (
    <aside className="filters-panel">
      <div className="filter-section">
        <div className="filter-label">Max price per night</div>
        <div className="price-range-row">
          <span className="price-tag">${filters.maxPrice}</span>
          <input
            type="range"
            min={50} max={500} step={10}
            value={filters.maxPrice}
            className="price-slider"
            onChange={e => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          />
        </div>
        <div className="price-hints">
          <span>$50</span><span>$500</span>
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-label">Amenities</div>
        <div className="amenity-checks">
          {AMENITY_KEYS.map(key => {
            const { label, icon } = AMENITY_LABELS[key];
            const checked = filters.amenities.includes(key);
            return (
              <label key={key} className={`amenity-toggle ${checked ? 'amenity-toggle--on' : ''}`}>
                <input type="checkbox" checked={checked} onChange={() => toggleAmenity(key)} />
                <span>{icon} {label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-label">Min guests</div>
        <div className="guests-row">
          {[0, 2, 4, 6, 8].map(n => (
            <button
              key={n}
              className={`guest-btn ${filters.guests === n ? 'guest-btn--active' : ''}`}
              onClick={() => onChange({ ...filters, guests: n })}
            >
              {n === 0 ? 'Any' : `${n}+`}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-label">Min rating</div>
        <div className="rating-filter-row">
          {[0, 3, 4, 4.5, 5].map(n => (
            <button
              key={n}
              className={`guest-btn ${filters.minRating === n ? 'guest-btn--active' : ''}`}
              onClick={() => onChange({ ...filters, minRating: n })}
            >
              {n === 0 ? 'Any' : (
                <span>{n}+ <span style={{ color: '#f59e0b' }}>★</span></span>
              )}
            </button>
          ))}
        </div>
      </div>

      <button
        className="btn-reset"
        onClick={() => onChange({ maxPrice: 500, amenities: [], guests: 0, minRating: 0 })}
      >
        Reset filters
      </button>
    </aside>
  );
}
