// ── importTrains.js ───────────────────────────────────────────────────────────
//  Reads train_info.csv + train_schedule.csv and inserts into the trains table.
//  Run once from the backend folder:  node importTrains.js
// ─────────────────────────────────────────────────────────────────────────────
require('dotenv').config();
const fs   = require('fs');
const path = require('path');
const { Pool } = require('pg');

// ── Create a dedicated single-connection pool just for this script ────────────
const pool = new Pool({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: String(process.env.DB_PASSWORD),   // force string → fixes SASL error
  database: process.env.DB_NAME,
  port:     Number(process.env.DB_PORT),
  max:      1,   // only 1 connection — no "too many clients" error
});

// ── 1. CSV parser helper ──────────────────────────────────────────────────────
function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines   = content.split('\n').filter(l => l.trim() !== '');

  const headers = lines[0]
    .split(',')
    .map(h => h.replace(/"/g, '').trim());

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i]
      .split(',')
      .map(v => v.replace(/"/g, '').trim());

    if (values.length < headers.length) continue;

    const row = {};
    headers.forEach((h, idx) => { row[h] = values[idx]; });
    rows.push(row);
  }
  return rows;
}

// ── 2. Load both CSVs ─────────────────────────────────────────────────────────
const INFO_PATH     = path.join(__dirname, '..', 'train_dataset', 'train_info.csv');
const SCHEDULE_PATH = path.join(__dirname, '..', 'train_dataset', 'train_schedule.csv');

console.log('Reading train_info.csv …');
const trainInfoRows = parseCSV(INFO_PATH);

console.log('Reading train_schedule.csv …');
const scheduleRows  = parseCSV(SCHEDULE_PATH);

// ── 3. Group schedule rows by Train_No (sorted by SN) ────────────────────────
const scheduleMap = {};
for (const row of scheduleRows) {
  const no = row['Train_No'];
  if (!scheduleMap[no]) scheduleMap[no] = [];
  scheduleMap[no].push(row);
}
for (const no of Object.keys(scheduleMap)) {
  scheduleMap[no].sort((a, b) => parseInt(a['SN']) - parseInt(b['SN']));
}

// ── valid time helper: must match HH:MM:SS ────────────────────────────────────
function isValidTime(t) {
  return typeof t === 'string' && /^\d{2}:\d{2}:\d{2}$/.test(t);
}

// ── 4. Build trains array ─────────────────────────────────────────────────────
const trains = [];

for (const info of trainInfoRows) {
  const no       = info['Train_No'];
  const schedule = scheduleMap[no];

  if (!schedule || schedule.length < 2) continue;

  const firstStop = schedule[0];
  const lastStop  = schedule[schedule.length - 1];

  const departure = firstStop['Departure_Time'];
  const arrival   = lastStop['Arrival_time'];

  // Skip records with missing or invalid time format
  if (!isValidTime(departure) || departure === '00:00:00') continue;
  if (!isValidTime(arrival)   || arrival   === '00:00:00') continue;

  const fareRaw = parseFloat(lastStop['SL']);
  const fare    = isNaN(fareRaw) || fareRaw <= 0 ? 100.00 : fareRaw;

  trains.push({
    train_number   : no,
    train_name     : info['Train_Name'],
    source         : info['Source_Station_Name'],
    destination    : info['Destination_Station_Name'],
    departure_time : departure,
    arrival_time   : arrival,
    total_seats    : 100,
    available_seats: 100,
    fare           : fare
  });
}

console.log(`Built ${trains.length} train records. Inserting into DB …`);

// ── 5. Insert using a single client + transaction ─────────────────────────────
async function importData() {
  const client = await pool.connect();   // ONE connection for everything
  let inserted = 0;
  let skipped  = 0;
  let errors   = 0;

  try {
    await client.query('BEGIN');   // start transaction

    for (const t of trains) {
      const result = await client.query(
        `INSERT INTO trains
           (train_number, train_name, source, destination,
            departure_time, arrival_time, total_seats, available_seats, fare)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (train_number) DO NOTHING`,
        [
          t.train_number, t.train_name, t.source, t.destination,
          t.departure_time, t.arrival_time,
          t.total_seats, t.available_seats, t.fare
        ]
      );
      if (result.rowCount === 0) skipped++;
      else inserted++;
    }

    await client.query('COMMIT');   // save everything at once
    console.log(`\n✅  Done!  Inserted: ${inserted}  |  Skipped (already exists): ${skipped}`);

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('\n❌  Transaction failed:', err.message);
    errors++;
  } finally {
    client.release();   // release the connection
    await pool.end();   // close pool completely
    process.exit(errors > 0 ? 1 : 0);
  }
}

importData();
