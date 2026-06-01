const express = require('express');
const router = express.Router();
const { getalltrains, searchtrains, gettrainbyid } = require('../controller/trainController');

// GET /api/trains
router.get('/', getalltrains);

// GET /api/trains/search?source=Delhi&destination=Mumbai
router.get('/search', searchtrains);

// GET /api/trains/5
router.get('/:id', gettrainbyid);

module.exports = router;