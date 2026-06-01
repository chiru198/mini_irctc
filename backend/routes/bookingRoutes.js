const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, cancelBooking } = require('../controller/bookingController');
const authMiddleware = require('../middleware/auth');

// POST /api/bookings  (login required)
router.post('/', authMiddleware, createBooking);

// GET /api/bookings/my  (login required)
router.get('/my', authMiddleware, getMyBookings);

// PUT /api/bookings/cancel/5  (login required)
router.put('/cancel/:id', authMiddleware, cancelBooking);

module.exports = router;