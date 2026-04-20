import { useState } from 'react';
import { useReviews } from '../hooks/useReviews';

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="star-picker">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          className={`star-pick-btn ${n <= (hovered || value) ? 'star-pick-btn--on' : ''}`}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
          aria-label={`Rate ${n}`}
        >★</button>
      ))}
      <span className="star-pick-label">
        {value ? ['', 'Terrible', 'Poor', 'Average', 'Good', 'Excellent'][value] : 'Select rating'}
      </span>
    </div>
  );
}

function StarDisplay({ value, size = 'sm' }) {
  return (
    <span className={`stars-display stars-display--${size}`}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} className={n <= Math.round(value) ? 'star-on' : 'star-off'}>★</span>
      ))}
    </span>
  );
}

function ReviewCard({ review }) {
  const date = new Date(review.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
  return (
    <div className="review-card">
      <div className="review-header">
        <div className="review-avatar">{review.author[0].toUpperCase()}</div>
        <div>
          <div className="review-author">{review.author}</div>
          <div className="review-meta">
            <StarDisplay value={review.rating} />
            <span className="review-date">{date}</span>
          </div>
        </div>
      </div>
      <p className="review-text">{review.comment}</p>
    </div>
  );
}

export default function ReviewSection({ houseId }) {
  const { reviews, loading, addReview, avgRating } = useReviews(houseId);
  const [form, setForm] = useState({ author: '', rating: 0, comment: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [thanks, setThanks] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.author.trim()) e.author = 'Please enter your name';
    if (!form.rating) e.rating = 'Please select a rating';
    if (form.comment.trim().length < 10) e.comment = 'Comment must be at least 10 characters';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSubmitting(true);
    await addReview({ author: form.author.trim(), rating: form.rating, comment: form.comment.trim() });
    setForm({ author: '', rating: 0, comment: '' });
    setErrors({});
    setSubmitting(false);
    setThanks(true);
    setTimeout(() => setThanks(false), 3000);
  };

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }));
  };

  return (
    <section className="review-section">
      <div className="review-section-header">
        <h3>Guest reviews</h3>
        {avgRating !== null && (
          <div className="avg-rating-badge">
            <StarDisplay value={avgRating} size="md" />
            <span className="avg-rating-num">{avgRating}</span>
            <span className="avg-rating-count">({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
          </div>
        )}
      </div>

      {/* Form */}
      <div className="review-form-wrap">
        <h4>Leave a review</h4>
        {thanks && <div className="review-thanks">✓ Thanks for your review!</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Your name</label>
            <input
              type="text"
              className={`form-input ${errors.author ? 'input-err' : ''}`}
              placeholder="Jane Smith"
              value={form.author}
              onChange={e => set('author', e.target.value)}
            />
            {errors.author && <span className="err-msg">{errors.author}</span>}
          </div>

          <div className="form-group">
            <label>Rating</label>
            <StarPicker value={form.rating} onChange={v => set('rating', v)} />
            {errors.rating && <span className="err-msg">{errors.rating}</span>}
          </div>

          <div className="form-group">
            <label>Comment</label>
            <textarea
              className={`form-input review-textarea ${errors.comment ? 'input-err' : ''}`}
              placeholder="Share your experience..."
              rows={4}
              value={form.comment}
              onChange={e => set('comment', e.target.value)}
            />
            {errors.comment && <span className="err-msg">{errors.comment}</span>}
          </div>

          <button type="submit" className="btn-review-submit" disabled={submitting}>
            {submitting ? 'Posting…' : 'Post review'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="review-list">
        {loading ? (
          <div className="review-loading">Loading reviews…</div>
        ) : reviews.length === 0 ? (
          <p className="review-empty">No reviews yet. Be the first!</p>
        ) : (
          reviews.map(r => <ReviewCard key={r.id} review={r} />)
        )}
      </div>
    </section>
  );
}
