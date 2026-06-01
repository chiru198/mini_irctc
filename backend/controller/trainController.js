const db = require('../config/db');

// GET ALL TRAINS
const getalltrains = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM trains');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// SEARCH TRAINS
const searchtrains = async (req, res) => {
  const { source, destination } = req.query;

  if (!source || !destination) {
    res.status(400).json({ message: 'Source and destination are required' });
    return;
  }

  try {
    const result = await db.query(
      'SELECT * FROM trains WHERE LOWER(source) = LOWER($1) AND LOWER(destination) = LOWER($2)',
      [source, destination]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET TRAIN BY ID
const gettrainbyid = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('SELECT * FROM trains WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Train not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getalltrains, searchtrains, gettrainbyid };
