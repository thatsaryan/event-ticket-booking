import { query, withTransaction } from '../db/pool.js';
import { AppError } from '../utils/AppError.js';
import { calculateBookingTotalPrice, canCancelBooking } from '../validators/bookingValidator.js';

export function mapBookingRow(row) {
  if (!row) return null;
  const mapped = {
    id: row.id,
    userId: row.user_id,
    eventId: row.event_id,
    tickets: row.tickets,
    unitPrice: Number(row.unit_price),
    totalPrice: Number(row.total_price),
    bookingDate: row.booking_date,
    status: row.status,
  };

  if (row.event_name !== undefined) {
    mapped.event = {
      id: row.event_id,
      eventCode: row.event_code,
      name: row.event_name,
      venue: row.event_venue,
      category: row.event_category,
      dateTime: row.event_date_time,
      isArchived: row.event_is_archived,
    };
  }

  return mapped;
}

export async function insertBookingRecord(client, { userId, eventId, tickets, unitPrice, totalPrice }) {
  const { rows } = await client.query(
    `INSERT INTO bookings (user_id, event_id, tickets, unit_price, total_price, status)
     VALUES ($1, $2, $3, $4, $5, 'CONFIRMED')
     RETURNING *`,
    [userId, eventId, tickets, unitPrice, totalPrice]
  );
  return rows[0];
}

export async function createBookingTransaction({ userId, eventId, tickets }, insertFn = insertBookingRecord) {
  return withTransaction(async (client) => {
    const { rows: eventRows } = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [eventId]
    );
    const event = eventRows[0];

    if (!event) {
      throw new AppError('Event not found', 404, 'EVENT_NOT_FOUND');
    }

    if (event.is_archived) {
      throw new AppError('Archived events cannot be booked', 409, 'EVENT_ARCHIVED');
    }

    if (new Date(event.date_time).getTime() <= Date.now()) {
      throw new AppError('Cannot book tickets for an event that has already started', 409, 'EVENT_STARTED');
    }

    if (event.available_seats < tickets) {
      throw new AppError('Insufficient seats available', 409, 'INSUFFICIENT_SEATS');
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [tickets, eventId]
    );

    const unitPrice = Number(event.ticket_price);
    const totalPrice = calculateBookingTotalPrice(unitPrice, tickets);

    const bookingRow = await insertFn(client, {
      userId,
      eventId,
      tickets,
      unitPrice,
      totalPrice,
    });

    return mapBookingRow(bookingRow);
  });
}

export async function findBookingsByUserId(userId, { page = 1, limit = 20 } = {}) {
  const offset = (page - 1) * limit;

  const countRes = await query(
    `SELECT COUNT(*)::int AS total FROM bookings WHERE user_id = $1`,
    [userId]
  );
  const total = countRes.rows[0].total;

  const { rows } = await query(
    `SELECT b.*,
            e.event_code,
            e.name AS event_name,
            e.venue AS event_venue,
            e.category AS event_category,
            e.date_time AS event_date_time,
            e.is_archived AS event_is_archived
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.user_id = $1
     ORDER BY b.booking_date DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return {
    bookings: rows.map(mapBookingRow),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function cancelBookingTransaction({ bookingId, userId }) {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `SELECT b.*, e.date_time AS event_date_time
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [bookingId]
    );
    const booking = rows[0];

    if (!booking) {
      throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    }

    if (booking.user_id !== userId) {
      throw new AppError('You are not authorized to cancel this booking', 403, 'FORBIDDEN');
    }

    const eligibility = canCancelBooking({
      status: booking.status,
      eventDateTime: booking.event_date_time,
    });

    if (!eligibility.allowed) {
      if (eligibility.reason === 'ALREADY_CANCELLED') {
        throw new AppError('Booking is already cancelled', 409, 'ALREADY_CANCELLED');
      }
      throw new AppError('Cannot cancel booking after the event has started', 409, 'EVENT_STARTED');
    }

    const { rows: updatedBookings } = await client.query(
      `UPDATE bookings
       SET status = 'CANCELLED'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets, booking.event_id]
    );

    return mapBookingRow(updatedBookings[0]);
  });
}
