const db = require('../config/db');

// ── CREATE BOOKING ────────────────────────────────────
const createBooking = async (req, res) => {
  const { train_id, journey_date, seats_booked, passengers } = req.body;
  const user_id = req.user.id;

  if (!train_id || !journey_date || !seats_booked) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  // Validate passengers array
  if (!passengers || !Array.isArray(passengers) || passengers.length !== parseInt(seats_booked)) {
    return res.status(400).json({ message: 'Passenger details required for each seat.' });
  }

  for (const p of passengers) {
    if (!p.name || !p.age || !p.gender) {
      return res.status(400).json({ message: 'Name, age and gender required for every passenger.' });
    }
  }

  try {
    const trainResult = await db.query(
      'SELECT * FROM trains WHERE id = $1', [train_id]
    );
    if (trainResult.rows.length === 0) {
      return res.status(404).json({ message: 'Train not found.' });
    }

    const train = trainResult.rows[0];

    if (train.available_seats < seats_booked) {
      return res.status(400).json({
        message: `Only ${train.available_seats} seats available.`
      });
    }

    // Calculate seat numbers
    const booked_so_far = train.total_seats - train.available_seats;
    const from_seat = booked_so_far + 1;
    const to_seat   = booked_so_far + parseInt(seats_booked);
    const total_fare = parseFloat(train.fare) * parseInt(seats_booked);

    // Insert booking — get the new booking id back
    const bookingResult = await db.query(
      `INSERT INTO bookings
       (user_id, train_id, journey_date, seats_booked, from_seat, to_seat, total_fare)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [user_id, train_id, journey_date, seats_booked, from_seat, to_seat, total_fare]
    );
    const booking_id = bookingResult.rows[0].id;

    // Reduce available seats
    await db.query(
      'UPDATE trains SET available_seats = available_seats - $1 WHERE id = $2',
      [seats_booked, train_id]
    );

    // Insert each passenger
    for (const p of passengers) {
      await db.query(
        'INSERT INTO passengers (booking_id, name, age, gender) VALUES ($1, $2, $3, $4)',
        [booking_id, p.name.trim(), parseInt(p.age), p.gender]
      );
    }

    res.status(201).json({
      message: 'Booking confirmed!',
      booking_id,
      seat_numbers: `${from_seat} to ${to_seat}`,
      total_fare
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── GET MY BOOKINGS ───────────────────────────────────
const getMyBookings = async (req, res) => {
  const user_id = req.user.id;

  try {
    const result = await db.query(
      `SELECT b.id, b.journey_date, b.seats_booked, b.from_seat, b.to_seat,
              b.total_fare, b.status, b.booked_at,
              t.train_name, t.train_number, t.source, t.destination,
              t.departure_time, t.arrival_time
       FROM bookings b
       JOIN trains t ON b.train_id = t.id
       WHERE b.user_id = $1
       ORDER BY b.booked_at DESC`,
      [user_id]
    );

    const bookings = result.rows;

    // Fetch passengers for each booking
    for (const booking of bookings) {
      const pResult = await db.query(
        'SELECT name, age, gender FROM passengers WHERE booking_id = $1 ORDER BY id',
        [booking.id]
      );
      booking.passengers = pResult.rows;
    }

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── CANCEL BOOKING ────────────────────────────────────
const cancelBooking = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  try {
    const bookingResult = await db.query(
      'SELECT * FROM bookings WHERE id = $1 AND user_id = $2',
      [id, user_id]
    );
    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const booking = bookingResult.rows[0];

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled.' });
    }

    await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2',
      ['cancelled', id]
    );

    // Restore seats back to train
    await db.query(
      'UPDATE trains SET available_seats = available_seats + $1 WHERE id = $2',
      [booking.seats_booked, booking.train_id]
    );

    res.json({ message: 'Booking cancelled successfully.' });

  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking };
