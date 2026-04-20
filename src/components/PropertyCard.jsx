import { useNavigate } from 'react-router-dom';
import { AMENITY_LABELS } from '../data/houses';

export default function PropertyCard({ house }) {
  const navigate = useNavigate();

  return (
    <div className="property-card" onClick={() => navigate(`/property/${house.id}`)}>
      <div className="card-img-wrap">
        <img src={house.image} alt={house.name} loading="lazy" />
        <div className="card-rating">★ {house.rating}</div>
      </div>
      <div className="card-body">
        <div className="card-location">{house.location}</div>
        <h3 className="card-title">{house.name}</h3>
        <p className="card-desc">{house.description}</p>
        <div className="card-amenities">
          {house.amenities.slice(0, 4).map(a => (
            <span key={a} className="amenity-chip">
              {AMENITY_LABELS[a]?.icon} {AMENITY_LABELS[a]?.label}
            </span>
          ))}
          {house.amenities.length > 4 && (
            <span className="amenity-chip amenity-chip--more">+{house.amenities.length - 4}</span>
          )}
        </div>
        <div className="card-footer">
          <div className="card-price">
            <span className="price-amount">${house.price}</span>
            <span className="price-night"> / night</span>
          </div>
          <div className="card-guests">👥 up to {house.guests}</div>
        </div>
      </div>
    </div>
  );
}
