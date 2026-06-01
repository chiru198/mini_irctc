-- ============================================================
--  Mini IRCTC - PostgreSQL Schema
--  Open pgAdmin4 → select "irctc" database
--  Open Query Tool → paste this → press F5
-- ============================================================

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(100) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TRAINS TABLE
CREATE TABLE IF NOT EXISTS trains (
  id               SERIAL PRIMARY KEY,
  train_number     VARCHAR(20) UNIQUE NOT NULL,
  train_name       VARCHAR(100) NOT NULL,
  source           VARCHAR(100) NOT NULL,
  destination      VARCHAR(100) NOT NULL,
  departure_time   TIME NOT NULL,
  arrival_time     TIME NOT NULL,
  total_seats      INT NOT NULL,
  available_seats  INT NOT NULL,
  fare             DECIMAL(10,2) NOT NULL
);

-- BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS bookings (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL REFERENCES users(id),
  train_id     INT NOT NULL REFERENCES trains(id),
  journey_date DATE NOT NULL,
  seats_booked INT NOT NULL DEFAULT 1,
  from_seat    INT NOT NULL,
  to_seat      INT NOT NULL,
  total_fare   DECIMAL(10,2) NOT NULL,
  status       VARCHAR(20) DEFAULT 'confirmed',
  booked_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SAMPLE TRAINS DATA
INSERT INTO trains (train_number, train_name, source, destination, departure_time, arrival_time, total_seats, available_seats, fare) VALUES
('12301', 'Rajdhani Express',  'Delhi',   'Mumbai',     '16:00:00', '08:00:00', 100, 100, 1500.00),
('12302', 'Shatabdi Express',  'Delhi',   'Chandigarh', '07:00:00', '10:30:00', 100, 100,  600.00),
('12303', 'Duronto Express',   'Mumbai',  'Pune',       '06:00:00', '08:30:00', 100, 100,  350.00),
('12304', 'Garib Rath',        'Delhi',   'Kolkata',    '12:00:00', '06:00:00', 100, 100,  800.00),
('12305', 'Vande Bharat',      'Chennai', 'Bangalore',  '06:00:00', '10:00:00', 100, 100,  900.00),
('12306', 'Karnataka Express', 'Delhi',   'Bangalore',  '20:00:00', '06:30:00', 100, 100, 1200.00),
('12307', 'Mumbai Mail',       'Mumbai',  'Delhi',      '21:00:00', '09:00:00', 100, 100, 1100.00);
