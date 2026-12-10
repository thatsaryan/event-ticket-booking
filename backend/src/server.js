import app from './app.js';
import { env } from './config/env.js';
import { pool } from './db/pool.js';

async function startServer() {
  try {
    await pool.query('SELECT 1');
    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to connect to PostgreSQL:', err.message);
    process.exit(1);
  }
}

startServer();
