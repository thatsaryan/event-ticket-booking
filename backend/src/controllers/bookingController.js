import { sendSuccess } from '../utils/response.js';
import { bookTickets, getUserBookings, cancelBooking } from '../services/bookingService.js';

export async function book(req, res, next) {
  try {
    const booking = await bookTickets({
      userId: req.user.userId,
      eventId: req.params.id,
      tickets: req.body?.tickets,
    });
    return sendSuccess(res, 201, 'Tickets booked successfully', { booking });
  } catch (err) {
    return next(err);
  }
}

export async function getMyBookings(req, res, next) {
  try {
    const result = await getUserBookings(req.user.userId, req.query);
    return sendSuccess(res, 200, 'User bookings retrieved successfully', result);
  } catch (err) {
    return next(err);
  }
}

export async function cancel(req, res, next) {
  try {
    const booking = await cancelBooking({
      bookingId: req.params.id,
      userId: req.user.userId,
    });
    return sendSuccess(res, 200, 'Booking cancelled successfully', { booking });
  } catch (err) {
    return next(err);
  }
}
