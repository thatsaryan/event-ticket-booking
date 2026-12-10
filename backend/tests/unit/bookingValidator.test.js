import { describe, it, expect } from 'vitest';
import {
  validateBookTicketsInput,
  calculateBookingTotalPrice,
  canCancelBooking,
} from '../../src/validators/bookingValidator.js';

describe('Booking Validation & Business Helpers', () => {
  describe('validateBookTicketsInput', () => {
    it('accepts positive integer ticket quantities', () => {
      expect(validateBookTicketsInput({ tickets: 1 }).valid).toBe(true);
      expect(validateBookTicketsInput({ tickets: 5 }).valid).toBe(true);
    });

    it('rejects zero, negative, decimal, and non-numeric quantities', () => {
      expect(validateBookTicketsInput({ tickets: 0 }).valid).toBe(false);
      expect(validateBookTicketsInput({ tickets: -2 }).valid).toBe(false);
      expect(validateBookTicketsInput({ tickets: 1.5 }).valid).toBe(false);
      expect(validateBookTicketsInput({ tickets: '2' }).valid).toBe(false);
      expect(validateBookTicketsInput({}).valid).toBe(false);
    });
  });

  describe('calculateBookingTotalPrice', () => {
    it('calculates exact total price from unit price and ticket count', () => {
      expect(calculateBookingTotalPrice(1000, 2)).toBe(2000);
      expect(calculateBookingTotalPrice(499.5, 3)).toBe(1498.5);
    });
  });

  describe('canCancelBooking', () => {
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const pastDate = new Date(Date.now() - 60 * 1000).toISOString();

    it('allows cancellation when CONFIRMED and event has not started', () => {
      expect(canCancelBooking({ status: 'CONFIRMED', eventDateTime: futureDate })).toEqual({
        allowed: true,
      });
    });

    it('rejects cancellation when already CANCELLED', () => {
      const res = canCancelBooking({ status: 'CANCELLED', eventDateTime: futureDate });
      expect(res.allowed).toBe(false);
      expect(res.reason).toBe('ALREADY_CANCELLED');
    });

    it('rejects cancellation when event has already started', () => {
      const res = canCancelBooking({ status: 'CONFIRMED', eventDateTime: pastDate });
      expect(res.allowed).toBe(false);
      expect(res.reason).toBe('EVENT_STARTED');
    });
  });
});
