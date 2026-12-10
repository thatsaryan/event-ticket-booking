import { sendSuccess } from '../utils/response.js';
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  getAdminEvents,
  updateEvent,
  addSeatsToEvent,
  deleteEvent,
} from '../services/eventService.js';

export async function create(req, res, next) {
  try {
    const event = await createEvent(req.body || {});
    return sendSuccess(res, 201, 'Event created successfully', { event });
  } catch (err) {
    return next(err);
  }
}

export async function listUpcoming(req, res, next) {
  try {
    const result = await getUpcomingEvents(req.query);
    return sendSuccess(res, 200, 'Upcoming events retrieved successfully', result);
  } catch (err) {
    return next(err);
  }
}

export async function search(req, res, next) {
  try {
    const result = await searchEvents(req.query);
    return sendSuccess(res, 200, 'Events retrieved successfully', result);
  } catch (err) {
    return next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const events = await getAdminEvents();
    return sendSuccess(res, 200, 'Admin events retrieved successfully', { events });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const event = await updateEvent(req.params.id, req.body || {});
    return sendSuccess(res, 200, 'Event updated successfully', { event });
  } catch (err) {
    return next(err);
  }
}

export async function addSeats(req, res, next) {
  try {
    const event = await addSeatsToEvent(req.params.id, req.body || {});
    return sendSuccess(res, 200, 'Seats added successfully', { event });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const event = await deleteEvent(req.params.id);
    return sendSuccess(res, 200, 'Event archived successfully', { event });
  } catch (err) {
    return next(err);
  }
}
