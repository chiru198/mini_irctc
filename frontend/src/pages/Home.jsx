import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    source: '',
    destination: '',
    date: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?source=${form.source}&destination=${form.destination}&date=${form.date}`);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="home">
      <div className="hero">
        <h1>Mini IRCTC</h1>
        <p>Search and book train tickets across India</p>
      </div>
      <div className="search-box">
        <h2>Search Trains</h2>
        <form onSubmit={handleSearch}>
          <div className="search-row">
            <input
              type="text"
              name="source"
              placeholder="From (e.g. Delhi)"
              value={form.source}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="destination"
              placeholder="To (e.g. Mumbai)"
              value={form.destination}
              onChange={handleChange}
              required
            />
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              min={today}
              required
            />
            <button type="submit">Search Trains</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Home;