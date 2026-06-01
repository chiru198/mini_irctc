import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [trains,  setTrains]  = useState([]);
  const [loading, setLoading] = useState(true);

  const source      = searchParams.get('source');
  const destination = searchParams.get('destination');
  const date        = searchParams.get('date');

  useEffect(() => {
    const fetchTrains = async () => {
      try {
        const res = await api.get(`/trains/search?source=${source}&destination=${destination}`);
        setTrains(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrains();
  }, [source, destination]);

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Searching trains...</p>
    </div>
  );

  return (
    <div className="search-results">
      <div className="results-header">
        <h2>{source} → {destination}</h2>
        <span className="date-badge">{date}</span>
      </div>

      {trains.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🚂</div>
          <h3>No trains found</h3>
          <p>Try different source or destination</p>
          <button onClick={() => navigate('/')} className="btn-back">Go Back</button>
        </div>
      ) : (
        <>
          <p className="results-count">{trains.length} train(s) found</p>
          <div className="train-list">
            {trains.map((train) => (
              <div className="train-card" key={train.id}>
                <div className="train-header">
                  <div>
                    <h3>{train.train_name}</h3>
                    <span className="train-number">#{train.train_number}</span>
                  </div>
                  <span className="fare-badge">Rs. {train.fare}</span>
                </div>

                <div className="train-timeline">
                  <div className="timeline-point">
                    <p className="time">{train.departure_time}</p>
                    <p className="station">{train.source}</p>
                  </div>
                  <div className="timeline-line">
                    <span className="duration">🚂</span>
                  </div>
                  <div className="timeline-point">
                    <p className="time">{train.arrival_time}</p>
                    <p className="station">{train.destination}</p>
                  </div>
                </div>

                <div className="train-footer">
                  <div className="seat-info">
                    <span className={train.available_seats < 10 ? 'seats-low' : 'seats-ok'}>
                      {train.available_seats} seats available
                    </span>
                  </div>
                  <button
                    className="btn-book"
                    disabled={train.available_seats === 0}
                    onClick={() => navigate(`/book/${train.id}?date=${date}`)}
                  >
                    {train.available_seats === 0 ? 'Train Full' : 'Book Now →'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default SearchResults;
