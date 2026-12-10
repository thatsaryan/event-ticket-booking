import { AppError } from '../utils/AppError.js';
import {
  validateCreateEventInput,
  validateUpdateEventInput,
  validateAddSeatsInput,
  validateSearchFilters,
  calculateUpdatedSeats,
} from '../validators/eventValidator.js';
import {
  findEventById,
  findEventByCode,
  createEventRecord,
  findUpcomingEvents,
  findAllEventsForAdmin,
  updateEventWithLock,
  addSeatsWithLock,
  archiveEventById,
} from '../repositories/eventRepository.js';

function parsePagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  return { page, limit };
}

export async function createEvent(payload) {
  const validation = validateCreateEventInput(payload);
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 400, 'VALIDATION_ERROR');
  }

  const normalizedCode = payload.eventCode.trim();
  const existing = await findEventByCode(normalizedCode);
  if (existing) {
    throw new AppError('An event with this event code already exists', 409, 'EVENT_CODE_EXISTS');
  }

  return createEventRecord({
    eventCode: normalizedCode,
    name: payload.name.trim(),
    venue: payload.venue.trim(),
    category: payload.category.trim().toUpperCase(),
    dateTime: new Date(payload.dateTime).toISOString(),
    ticketPrice: Number(payload.ticketPrice),
    totalSeats: payload.totalSeats,
  });
}

export async function getUpcomingEvents(query = {}) {
  const { page, limit } = parsePagination(query);
  return findUpcomingEvents({ page, limit });
}

export async function searchEvents(query = {}) {
  const validation = validateSearchFilters(query);
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 400, 'VALIDATION_ERROR');
  }

  const { page, limit } = parsePagination(query);
  return findUpcomingEvents({
    name: query.name,
    venue: query.venue,
    category: query.category,
    startDate: query.startDate,
    endDate: query.endDate,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    page,
    limit,
  });
}

export async function getAdminEvents() {
  return findAllEventsForAdmin({ includeArchived: true });
}

export async function updateEvent(id, payload) {
  const validation = validateUpdateEventInput(payload);
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 400, 'VALIDATION_ERROR');
  }

  const updated = await updateEventWithLock(id, async (current, client) => {
    if (current.isArchived) {
      throw new AppError('Archived event cannot be updated', 409, 'EVENT_ARCHIVED');
    }

    const nextCode = payload.eventCode !== undefined ? payload.eventCode.trim() : current.eventCode;
    if (nextCode !== current.eventCode) {
      const { rows } = await client.query(
        'SELECT id FROM events WHERE event_code = $1 AND id <> $2 LIMIT 1',
        [nextCode, id]
      );
      if (rows.length > 0) {
        throw new AppError('An event with this event code already exists', 409, 'EVENT_CODE_EXISTS');
      }
    }

    let nextTotalSeats = current.totalSeats;
    let nextAvailableSeats = current.availableSeats;

    if (payload.totalSeats !== undefined && payload.totalSeats !== current.totalSeats) {
      const seatCalc = calculateUpdatedSeats(
        current.totalSeats,
        current.availableSeats,
        payload.totalSeats
      );
      if (!seatCalc.valid) {
        throw new AppError(seatCalc.error, 409, 'SEAT_CAPACITY_CONFLICT');
      }
      nextTotalSeats = payload.totalSeats;
      nextAvailableSeats = seatCalc.availableSeats;
    }

    return {
      eventCode: nextCode,
      name: payload.name !== undefined ? payload.name.trim() : current.name,
      venue: payload.venue !== undefined ? payload.venue.trim() : current.venue,
      category:
        payload.category !== undefined
          ? payload.category.trim().toUpperCase()
          : current.category,
      dateTime:
        payload.dateTime !== undefined
          ? new Date(payload.dateTime).toISOString()
          : current.dateTime,
      ticketPrice:
        payload.ticketPrice !== undefined ? Number(payload.ticketPrice) : current.ticketPrice,
      totalSeats: nextTotalSeats,
      availableSeats: nextAvailableSeats,
    };
  });

  if (!updated) {
    throw new AppError('Event not found', 404, 'EVENT_NOT_FOUND');
  }

  return updated;
}

export async function addSeatsToEvent(id, payload) {
  const validation = validateAddSeatsInput(payload);
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 400, 'VALIDATION_ERROR');
  }

  const result = await addSeatsWithLock(id, payload.seats);
  if (!result) {
    throw new AppError('Event not found', 404, 'EVENT_NOT_FOUND');
  }
  if (result.archived) {
    throw new AppError('Cannot add seats to an archived event', 409, 'EVENT_ARCHIVED');
  }

  return result;
}

export async function deleteEvent(id) {
  const existing = await findEventById(id);
  if (!existing) {
    throw new AppError('Event not found', 404, 'EVENT_NOT_FOUND');
  }
  if (existing.isArchived) {
    throw new AppError('Event is already archived', 409, 'EVENT_ALREADY_ARCHIVED');
  }

  return archiveEventById(id);
}
