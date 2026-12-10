import { describe, it, expect } from 'vitest';
import {
  validateCreateEventInput,
  validateAddSeatsInput,
  validateSearchFilters,
  calculateUpdatedSeats,
} from '../../src/validators/eventValidator.js';

describe('Event Validation & Seat Math', () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  describe('validateCreateEventInput', () => {
    it('accepts valid event payload', () => {
      const result = validateCreateEventInput({
        eventCode: 'TECH2027',
        name: 'Tech Conference 2027',
        venue: 'Ahmedabad Convention Centre',
        category: 'CONFERENCE',
        dateTime: futureDate,
        ticketPrice: 1000,
        totalSeats: 100,
      });
      expect(result.valid).toBe(true);
    });

    it('rejects past event dateTime', () => {
      const result = validateCreateEventInput({
        eventCode: 'PAST2020',
        name: 'Past Event',
        venue: 'Hall A',
        category: 'CONCERT',
        dateTime: pastDate,
        ticketPrice: 500,
        totalSeats: 50,
      });
      expect(result.valid).toBe(false);
    });

    it('rejects invalid category, negative price, and non-positive/decimal totalSeats', () => {
      expect(
        validateCreateEventInput({
          eventCode: 'E1',
          name: 'Event',
          venue: 'Venue',
          category: 'INVALID',
          dateTime: futureDate,
          ticketPrice: 100,
          totalSeats: 10,
        }).valid
      ).toBe(false);

      expect(
        validateCreateEventInput({
          eventCode: 'E2',
          name: 'Event',
          venue: 'Venue',
          category: 'SPORTS',
          dateTime: futureDate,
          ticketPrice: -10,
          totalSeats: 10,
        }).valid
      ).toBe(false);

      expect(
        validateCreateEventInput({
          eventCode: 'E3',
          name: 'Event',
          venue: 'Venue',
          category: 'SPORTS',
          dateTime: futureDate,
          ticketPrice: 100,
          totalSeats: 10.5,
        }).valid
      ).toBe(false);

      expect(
        validateCreateEventInput({
          eventCode: 'E4',
          name: 'Event',
          venue: 'Venue',
          category: 'SPORTS',
          dateTime: futureDate,
          ticketPrice: 100,
          totalSeats: 0,
        }).valid
      ).toBe(false);
    });
  });

  describe('validateAddSeatsInput', () => {
    it('accepts positive integer seats', () => {
      expect(validateAddSeatsInput({ seats: 50 }).valid).toBe(true);
    });

    it('rejects zero, negative, decimal, or missing seats', () => {
      expect(validateAddSeatsInput({ seats: 0 }).valid).toBe(false);
      expect(validateAddSeatsInput({ seats: -5 }).valid).toBe(false);
      expect(validateAddSeatsInput({ seats: 2.5 }).valid).toBe(false);
      expect(validateAddSeatsInput({}).valid).toBe(false);
    });
  });

  describe('calculateUpdatedSeats', () => {
    it('recalculates available seats preserving booked seats', () => {
      // 100 total, 60 available => 40 booked. New total = 150 => 110 available.
      const res = calculateUpdatedSeats(100, 60, 150);
      expect(res.valid).toBe(true);
      expect(res.availableSeats).toBe(110);
      expect(res.bookedSeats).toBe(40);
    });

    it('rejects reducing totalSeats below already booked seats', () => {
      const res = calculateUpdatedSeats(100, 60, 30);
      expect(res.valid).toBe(false);
    });
  });

  describe('validateSearchFilters', () => {
    it('accepts valid combined filters and rejects inverted ranges or invalid dates', () => {
      expect(
        validateSearchFilters({
          name: 'Tech',
          category: 'CONFERENCE',
          startDate: '2027-01-01',
          endDate: '2027-03-31',
          minPrice: '500',
          maxPrice: '2000',
        }).valid
      ).toBe(true);

      expect(
        validateSearchFilters({ startDate: '2027-05-01', endDate: '2027-01-01' }).valid
      ).toBe(false);

      expect(validateSearchFilters({ startDate: 'not-a-date' }).valid).toBe(false);
      expect(validateSearchFilters({ minPrice: '2000', maxPrice: '500' }).valid).toBe(false);
      expect(validateSearchFilters({ category: 'UNKNOWN' }).valid).toBe(false);
    });
  });
});
