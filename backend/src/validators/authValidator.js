const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validatePasswordStrength(password) {
  const errors = [];
  if (typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (typeof password !== 'string' || !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (typeof password !== 'string' || !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (typeof password !== 'string' || !/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (typeof password !== 'string' || !/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  return errors;
}

export function validateRegisterInput({ name, email, password } = {}) {
  const errors = [];

  if (typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Name is required');
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('Valid email is required');
  }

  errors.push(...validatePasswordStrength(password));

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateLoginInput({ email, password } = {}) {
  const errors = [];

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('Valid email is required');
  }

  if (typeof password !== 'string' || password.length === 0) {
    errors.push('Password is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
