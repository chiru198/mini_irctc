import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

function BookTrain() {
  const { trainId } = useParams();
  const [searchParams] = useSearchParams();
  const date = searchParams.get('date');
  const navigate = useNavigate();

  const [train,      setTrain]      = useState(null);
  const [seats,      setSeats]      = useState(1);
  const [passengers, setPassengers] = useState([{ name: '', age: '', gender: 'Male' }]);
  const [message,    setMessage]    = useState('');
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);

  // Load train details
  useEffect(() => {
    api.get(`/trains/${trainId}`)
      .then((res) => setTrain(res.data))
      .catch(() => setError('Could not load train details.'));
  }, [trainId]);

  // When seats count changes → resize passengers array
  useEffect(() => {
    setPassengers(prev => {
      const updated = [...prev];
      while (updated.length < seats) updated.push({ name: '', age: '', gender: 'Male' });
      while (updated.length > seats) updated.pop();
      return updated;
    });
  }, [seats]);

  // Update a single passenger field
  const updatePassenger = (index, field, value) => {
    setPassengers(prev =>
      prev.map((p, i) => i === index ? { ...p, [field]: value } : p)
    );
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // Front-end validation
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.name.trim()) return setError(`Enter name for Passenger ${i + 1}.`);
      if (!p.age || p.age < 1 || p.age > 120) return setError(`Enter valid age for Passenger ${i + 1}.`);
    }

    setLoading(true);
    try {
      const res = await api.post('/bookings', {
        train_id:     trainId,
        journey_date: date,
        seats_booked: seats,
        passengers,
      });
      setMessage(`Booking Confirmed! Seats: ${res.data.seat_numbers} | Total: Rs.${res.data.total_fare}`);
      setTimeout(() => navigate('/my-bookings'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!train) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Loading train details...</p>
    </div>
  );

  return (
    <div className="book-container">
      <button className="btn-back-link" onClick={() => navigate(-1)}>← Go Back</button>
      <h2>Book Your Ticket</h2>

      {/* Train summary card */}
      <div className="train-card">
        <div className="train-header">
          <div>
            <h3>{train.train_name}</h3>
            <span className="train-number">#{train.train_number}</span>
          </div>
          <span className="fare-badge">Rs. {train.fare} / seat</span>
        </div>

        <div className="train-timeline">
          <div className="timeline-point">
            <p className="time">{train.departure_time}</p>
            <p className="station">{train.source}</p>
          </div>
          <div className="timeline-line">🚂</div>
          <div className="timeline-point">
            <p className="time">{train.arrival_time}</p>
            <p className="station">{train.destination}</p>
          </div>
        </div>

        <div className="journey-info">
          <span>📅 Journey Date: <strong>{date}</strong></span>
          <span>💺 Available: <strong>{train.available_seats} seats</strong></span>
        </div>
      </div>

      {message && <div className="success">✅ {message}</div>}
      {error   && <div className="error">{error}</div>}

      <form onSubmit={handleBook}>
        {/* Seats selector */}
        <div className="book-form-card">
          <h3>Number of Seats</h3>
          <div className="seats-selector">
            <span className="seats-label">How many passengers?</span>
            <div className="seats-control">
              <button type="button" onClick={() => setSeats(s => Math.max(1, s - 1))}>−</button>
              <span>{seats}</span>
              <button type="button" onClick={() => setSeats(s => Math.min(train.available_seats, s + 1))}>+</button>
            </div>
          </div>
        </div>

        {/* Passenger forms — one per seat */}
        {passengers.map((p, i) => (
          <div className="book-form-card passenger-card" key={i}>
            <h3>Passenger {i + 1} <span className="seat-tag">Seat {(train.total_seats - train.available_seats) + i + 1}</span></h3>

            <div className="passenger-fields">
              <div className="field-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={p.name}
                  onChange={(e) => updatePassenger(i, 'name', e.target.value)}
                  required
                />
              </div>

              <div className="field-group field-small">
                <label>Age</label>
                <input
                  type="number"
                  placeholder="Age"
                  min="1"
                  max="120"
                  value={p.age}
                  onChange={(e) => updatePassenger(i, 'age', e.target.value)}
                  required
                />
              </div>

              <div className="field-group field-small">
                <label>Gender</label>
                <select
                  value={p.gender}
                  onChange={(e) => updatePassenger(i, 'gender', e.target.value)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>
        ))}

        {/* Fare summary */}
        <div className="book-form-card">
          <h3>Fare Summary</h3>
          <div className="fare-summary">
            <div className="fare-row">
              <span>Fare per seat</span>
              <span>Rs. {train.fare}</span>
            </div>
            <div className="fare-row">
              <span>Seats</span>
              <span>× {seats}</span>
            </div>
            <div className="fare-row total">
              <span>Total Amount</span>
              <span>Rs. {(parseFloat(train.fare) * seats).toFixed(2)}</span>
            </div>
          </div>

          <button type="submit" className="btn-confirm" disabled={loading}>
            {loading ? 'Booking...' : `Confirm Booking — Rs. ${(parseFloat(train.fare) * seats).toFixed(2)}`}
          </button>
        </div>
      </form>
    </div>
  );
}

export default BookTrain;
