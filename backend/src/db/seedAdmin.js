import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { pool } from './pool.js';
import { validatePasswordStrength } from '../validators/authValidator.js';
import { createUser, findUserByEmail } from '../repositories/userRepository.js';

export async function seedAdmin() {
  const { name, email, password } = env.adminSeed;
  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables');
  }

  const passwordErrors = validatePasswordStrength(password);
  if (passwordErrors.length > 0) {
    throw new Error(`Invalid ADMIN_PASSWORD: ${passwordErrors.join(', ')}`);
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    console.log(`Admin user already exists: ${existing.email}`);
    return existing;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await createUser({
    name,
    email,
    passwordHash,
    role: 'ADMIN',
  });

  console.log(`Admin user created: ${admin.email}`);
  return admin;
}

if (process.argv[1] && process.argv[1].endsWith('seedAdmin.js')) {
  seedAdmin()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Admin seed failed:', err.message);
      await pool.end();
      process.exit(1);
    });
}
