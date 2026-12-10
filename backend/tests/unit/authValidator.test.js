import { describe, it, expect } from 'vitest';
import { validateRegisterInput, validateLoginInput } from '../../src/validators/authValidator.js';

describe('Auth Input Validation', () => {
  describe('validateRegisterInput', () => {
    it('accepts valid name, email, and strong password', () => {
      const result = validateRegisterInput({
        name: 'Aryan Maheta',
        email: 'aryan@example.com',
        password: 'Secure@Password1',
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('rejects empty or whitespace-only name', () => {
      const result = validateRegisterInput({
        name: '   ',
        email: 'aryan@example.com',
        password: 'Secure@Password1',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('rejects invalid email format', () => {
      const result = validateRegisterInput({
        name: 'Aryan',
        email: 'not-an-email',
        password: 'Secure@Password1',
      });
      expect(result.valid).toBe(false);
    });

    it('rejects password shorter than 8 characters', () => {
      const result = validateRegisterInput({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'Ab1@xyz',
      });
      expect(result.valid).toBe(false);
    });

    it('rejects password without uppercase letter', () => {
      const result = validateRegisterInput({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'secure@password1',
      });
      expect(result.valid).toBe(false);
    });

    it('rejects password without lowercase letter', () => {
      const result = validateRegisterInput({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'SECURE@PASSWORD1',
      });
      expect(result.valid).toBe(false);
    });

    it('rejects password without number', () => {
      const result = validateRegisterInput({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'Secure@Password',
      });
      expect(result.valid).toBe(false);
    });

    it('rejects password without special character', () => {
      const result = validateRegisterInput({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'SecurePassword1',
      });
      expect(result.valid).toBe(false);
    });
  });

  describe('validateLoginInput', () => {
    it('accepts valid email and non-empty password', () => {
      const result = validateLoginInput({
        email: 'aryan@example.com',
        password: 'Secure@Password1',
      });
      expect(result.valid).toBe(true);
    });

    it('rejects missing password or invalid email', () => {
      expect(validateLoginInput({ email: 'bad', password: '123' }).valid).toBe(false);
      expect(validateLoginInput({ email: 'aryan@example.com', password: '' }).valid).toBe(false);
    });
  });
});
