import { pool } from '../../src/db/pool.js';

export async function resetDatabase() {
  await pool.query('TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE');
}

export async function closeDatabase() {
  await pool.end();
}
