import { sendSuccess } from '../utils/response.js';
import {
  registerUser,
  loginUser,
  getAuthenticatedProfile,
} from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    const user = await registerUser({ name, email, password });
    return sendSuccess(res, 201, 'User registered successfully', { user });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const result = await loginUser({ email, password });
    return sendSuccess(res, 200, 'Login successful', result);
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await getAuthenticatedProfile(req.user.userId);
    return sendSuccess(res, 200, 'Authenticated user profile', { user });
  } catch (err) {
    return next(err);
  }
}

export function adminCheck(req, res) {
  return sendSuccess(res, 200, 'Admin access verified', { role: req.user.role });
}
