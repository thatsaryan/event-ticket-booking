import { pool } from './pool.js';
import { seedAdmin } from './seedAdmin.js';

async function reset() {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('resetForE2E must only run in NODE_ENV=test');
  }
  await pool.query('TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE');
  await seedAdmin();
  await pool.end();
}

reset()
  .then(() => {
    console.log('E2E test database reset and admin seeded.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('E2E reset failed:', err.message);
    process.exit(1);
  });
