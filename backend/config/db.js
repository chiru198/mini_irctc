const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: String(process.env.DB_PASSWORD),   // force string (fixes SASL error)
  database: process.env.DB_NAME,
  port:     Number(process.env.DB_PORT),
});

module.exports = pool;
