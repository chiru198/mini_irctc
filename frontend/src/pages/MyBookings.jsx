import { useEffect, useState } from 'react';
import api from '../api/axios';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.put(`/bookings/cancel/${id}`);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
    }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Loading your bookings...</p>
    </div>
  );

  return (
    <div className="bookings-page">
      <div className="page-header">
        <h2>My Bookings</h2>
        <span className="booking-count">{bookings.length} booking(s)</span>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎫</div>
          <h3>No bookings yet</h3>
          <p>Search for trains and book your first ticket!</p>
          <a href="/" className="btn-search-now">Search Trains</a>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((b) => (
            <div className={`booking-card ${b.status}`} key={b.id}>

              {/* Top: train name + status */}
              <div className="booking-top">
                <div className="booking-train-info">
                  <h3>{b.train_name}</h3>
                  <span className="train-number">#{b.train_number}</span>
                </div>
                <span className={`status-badge ${b.status}`}>
                  {b.status === 'confirmed' ? '✅ Confirmed' : '❌ Cancelled'}
                </span>
              </div>

              {/* Timeline */}
              <div className="booking-timeline">
                <div className="timeline-point">
                  <p className="time">{b.departure_time}</p>
                  <p className="station">{b.source}</p>
                </div>
                <div className="timeline-line">→</div>
                <div className="timeline-point">
                  <p className="time">{b.arrival_time}</p>
                  <p className="station">{b.destination}</p>
                </div>
              </div>

              {/* Journey details */}
              <div className="booking-details">
                <div className="detail-item">
                  <span className="detail-label">Journey Date</span>
                  <span className="detail-value">
                    {new Date(b.journey_date).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Seats</span>
                  <span className="detail-value">{b.seats_booked} (Seat {b.from_seat} – {b.to_seat})</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Total Fare</span>
                  <span className="detail-value fare-value">Rs. {b.total_fare}</span>
                </div>
              </div>

              {/* Passengers */}
              {b.passengers && b.passengers.length > 0 && (
                <div className="passengers-section">
                  <h4 className="passengers-title">👥 Passengers</h4>
                  <div className="passengers-table">
                    <div className="passengers-header">
                      <span>Name</span>
                      <span>Age</span>
                      <span>Gender</span>
                      <span>Seat</span>
                    </div>
                    {b.passengers.map((p, i) => (
                      <div className="passenger-row" key={i}>
                        <span>{p.name}</span>
                        <span>{p.age} yrs</span>
                        <span>{p.gender}</span>
                        <span>Seat {b.from_seat + i}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="booking-footer">
                <span className="booked-at">
                  Booked on: {new Date(b.booked_at).toLocaleString('en-IN')}
                </span>
                {b.status === 'confirmed' && (
                  <button className="btn-cancel" onClick={() => handleCancel(b.id)}>
                    Cancel Booking
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
