import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHouse } from '../hooks/useHouses';
import { AMENITY_LABELS } from '../data/houses';
import BookingModal from '../components/BookingModal';
import ReviewSection from '../components/ReviewSection';
import { useReviews } from '../hooks/useReviews';

export default function PropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { house, loading } = useHouse(id);
  const { avgRating, reviews } = useReviews(id);
  const [showModal, setShowModal] = useState(false);

  if (loading) {
    return (
      <div className="property-loading">
        <div className="skeleton-hero" />
        <div className="skeleton-text" />
      </div>
    );
  }

  if (!house) {
    return (
      <div className="not-found">
        <h2>Property not found</h2>
        <button className="btn-outline" onClick={() => navigate('/')}>← Back to catalog</button>
      </div>
    );
  }

  return (
    <div className="property-page">
      <button className="back-btn" onClick={() => navigate('/')}>← Back</button>

      <div className="property-hero">
        <img src={house.image} alt={house.name} />
        <div className="hero-badge">★ {house.rating}</div>
      </div>

      <div className="property-content">
        <div className="property-info">
          <div className="property-location">{house.location}</div>
          <h1 className="property-name">{house.name}</h1>
          <p className="property-desc">{house.description}</p>

          <div className="amenities-section">
            <h3>Amenities</h3>
            <div className="amenities-grid">
              {house.amenities.map(a => (
                <div key={a} className="amenity-item">
                  <span className="amenity-icon">{AMENITY_LABELS[a]?.icon}</span>
                  <span>{AMENITY_LABELS[a]?.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="guests-info">
            👥 Up to <strong>{house.guests}</strong> guests
          </div>
        </div>

        <div className="booking-sidebar">
          <div className="booking-card">
            <div className="booking-price">
              <span className="big-price">${house.price}</span>
              <span className="price-label"> / night</span>
            </div>
            <div className="booking-rating">
          ★ {avgRating ?? house.rating}
          {reviews.length > 0 && <span className="rating-count"> · {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>}
          {' · Eco certified'}
        </div>
            <button className="btn-primary w-full mt-3" onClick={() => setShowModal(true)}>
              Book now
            </button>
            <p className="booking-note">Free cancellation within 48h</p>
          </div>
        </div>
      </div>

      <ReviewSection houseId={house.id} />

      {showModal && <BookingModal house={house} onClose={() => setShowModal(false)} />}
    </div>
  );
}
