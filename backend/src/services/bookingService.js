import { AppError } from '../utils/AppError.js';
import { validateBookTicketsInput } from '../validators/bookingValidator.js';
import * as bookingRepository from '../repositories/bookingRepository.js';

export async function bookTickets({ userId, eventId, tickets }) {
  const validation = validateBookTicketsInput({ tickets });
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 400, 'VALIDATION_ERROR');
  }

  return bookingRepository.createBookingTransaction(
    { userId, eventId, tickets },
    bookingRepository.insertBookingRecord
  );
}

export async function getUserBookings(userId, query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  return bookingRepository.findBookingsByUserId(userId, { page, limit });
}

export async function cancelBooking({ bookingId, userId }) {
  return bookingRepository.cancelBookingTransaction({ bookingId, userId });
}
