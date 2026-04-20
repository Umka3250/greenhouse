import { useState } from 'react';
import { createBooking } from '../hooks/useHouses';

const today = () => new Date().toISOString().split('T')[0];
const addDays = (d, n) => {
  const dt = new Date(d);
  dt.setDate(dt.getDate() + n);
  return dt.toISOString().split('T')[0];
};

export default function BookingModal({ house, onClose }) {
  const [form, setForm] = useState({ checkIn: today(), checkOut: addDays(today(), 3), name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const nights = Math.max(1, Math.round((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email required';
    if (form.checkOut <= form.checkIn) e.checkOut = 'Check-out must be after check-in';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    await createBooking({
      houseId: house.id,
      houseName: house.name,
      guestName: form.name,
      guestEmail: form.email,
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      nights,
      totalPrice: nights * house.price,
    });
    setLoading(false);
    setDone(true);
  };

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        {done ? (
          <div className="booking-success">
            <div className="success-icon">🌿</div>
            <h3>Booking confirmed!</h3>
            <p>We'll send details to <strong>{form.email}</strong></p>
            <div className="booking-summary">
              <div>{house.name}</div>
              <div>{form.checkIn} → {form.checkOut} · {nights} nights</div>
              <div className="summary-total">${nights * house.price} total</div>
            </div>
            <button className="btn-primary" onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <h2 className="modal-title">Book your stay</h2>
            <div className="modal-house-row">
              <img src={house.image} alt={house.name} />
              <div>
                <div className="modal-house-name">{house.name}</div>
                <div className="modal-house-price">${house.price} / night</div>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label>Check-in</label>
                  <input type="date" value={form.checkIn} min={today()}
                    onChange={e => set('checkIn', e.target.value)} className="form-input" />
                </div>
                <div className="form-group">
                  <label>Check-out</label>
                  <input type="date" value={form.checkOut} min={addDays(form.checkIn, 1)}
                    onChange={e => set('checkOut', e.target.value)}
                    className={`form-input ${errors.checkOut ? 'input-err' : ''}`} />
                  {errors.checkOut && <span className="err-msg">{errors.checkOut}</span>}
                </div>
              </div>

              <div className="form-group">
                <label>Your name</label>
                <input type="text" value={form.name} placeholder="Jane Smith"
                  onChange={e => set('name', e.target.value)}
                  className={`form-input ${errors.name ? 'input-err' : ''}`} />
                {errors.name && <span className="err-msg">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label>Email</label>
                <input type="email" value={form.email} placeholder="jane@example.com"
                  onChange={e => set('email', e.target.value)}
                  className={`form-input ${errors.email ? 'input-err' : ''}`} />
                {errors.email && <span className="err-msg">{errors.email}</span>}
              </div>

              <div className="modal-total">
                {nights} night{nights !== 1 ? 's' : ''} × ${house.price} = <strong>${nights * house.price}</strong>
              </div>

              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? 'Booking…' : 'Confirm booking'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
