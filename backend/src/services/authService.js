import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { validateRegisterInput, validateLoginInput } from '../validators/authValidator.js';
import { createUser, findUserByEmail, findUserById } from '../repositories/userRepository.js';

const BCRYPT_ROUNDS = env.isTest ? 6 : 12;

function toSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.created_at,
  };
}

export async function registerUser({ name, email, password }) {
  const validation = validateRegisterInput({ name, email, password });
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 400, 'VALIDATION_ERROR');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  // Role is always forced to USER for public registrations
  const user = await createUser({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'USER',
  });

  return toSafeUser(user);
}

export async function loginUser({ email, password }) {
  const validation = validateLoginInput({ email, password });
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 400, 'VALIDATION_ERROR');
  }

  if (!env.jwt.secret) {
    throw new AppError('JWT configuration is missing', 500, 'SERVER_CONFIG_ERROR');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByEmail(normalizedEmail);
  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  return {
    token,
    user: toSafeUser(user),
  };
}

export async function getAuthenticatedProfile(userId) {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  return toSafeUser(user);
}
