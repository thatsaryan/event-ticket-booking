export const VALID_CATEGORIES = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'];

function isValidFutureDate(value) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
}

export function validateEventFields(payload = {}, { requireAll = true } = {}) {
  const errors = [];
  const { eventCode, name, venue, category, dateTime, ticketPrice, totalSeats } = payload;

  if (requireAll || eventCode !== undefined) {
    if (typeof eventCode !== 'string' || eventCode.trim().length === 0) {
      errors.push('Event code is required');
    }
  }

  if (requireAll || name !== undefined) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      errors.push('Event name is required');
    }
  }

  if (requireAll || venue !== undefined) {
    if (typeof venue !== 'string' || venue.trim().length === 0) {
      errors.push('Venue is required');
    }
  }

  if (requireAll || category !== undefined) {
    const normalized = typeof category === 'string' ? category.trim().toUpperCase() : '';
    if (!VALID_CATEGORIES.includes(normalized)) {
      errors.push(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`);
    }
  }

  if (requireAll || dateTime !== undefined) {
    if (!isValidFutureDate(dateTime)) {
      errors.push('Event dateTime must be a valid future date');
    }
  }

  if (requireAll || ticketPrice !== undefined) {
    if (typeof ticketPrice !== 'number' || Number.isNaN(ticketPrice) || ticketPrice < 0) {
      errors.push('Ticket price must be a non-negative number');
    }
  }

  if (requireAll || totalSeats !== undefined) {
    if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
      errors.push('Total seats must be a positive integer');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCreateEventInput(payload) {
  return validateEventFields(payload, { requireAll: true });
}

export function validateUpdateEventInput(payload) {
  return validateEventFields(payload, { requireAll: false });
}

export function validateAddSeatsInput({ seats } = {}) {
  const errors = [];
  if (!Number.isInteger(seats) || seats <= 0) {
    errors.push('Seats to add must be a positive integer');
  }
  return {
    valid: errors.length === 0,
    errors,
  };
}

export function calculateUpdatedSeats(currentTotalSeats, currentAvailableSeats, newTotalSeats) {
  const bookedSeats = currentTotalSeats - currentAvailableSeats;
  if (!Number.isInteger(newTotalSeats) || newTotalSeats <= 0) {
    return { valid: false, error: 'Total seats must be a positive integer' };
  }
  if (newTotalSeats < bookedSeats) {
    return {
      valid: false,
      error: `Total seats (${newTotalSeats}) cannot be less than already booked seats (${bookedSeats})`,
    };
  }
  return {
    valid: true,
    bookedSeats,
    availableSeats: newTotalSeats - bookedSeats,
  };
}

export function validateSearchFilters(query = {}) {
  const errors = [];
  const { category, startDate, endDate, minPrice, maxPrice } = query;

  if (category !== undefined && category !== '') {
    const normalized = String(category).trim().toUpperCase();
    if (!VALID_CATEGORIES.includes(normalized)) {
      errors.push(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`);
    }
  }

  let parsedStart = null;
  let parsedEnd = null;

  if (startDate !== undefined && startDate !== '') {
    parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      errors.push('Invalid startDate');
    }
  }

  if (endDate !== undefined && endDate !== '') {
    parsedEnd = new Date(endDate);
    if (Number.isNaN(parsedEnd.getTime())) {
      errors.push('Invalid endDate');
    }
  }

  if (parsedStart && parsedEnd && !Number.isNaN(parsedStart.getTime()) && !Number.isNaN(parsedEnd.getTime())) {
    if (parsedStart.getTime() > parsedEnd.getTime()) {
      errors.push('startDate cannot exceed endDate');
    }
  }

  let parsedMin = null;
  let parsedMax = null;

  if (minPrice !== undefined && minPrice !== '') {
    parsedMin = Number(minPrice);
    if (Number.isNaN(parsedMin) || parsedMin < 0) {
      errors.push('minPrice must be a non-negative number');
    }
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    parsedMax = Number(maxPrice);
    if (Number.isNaN(parsedMax) || parsedMax < 0) {
      errors.push('maxPrice must be a non-negative number');
    }
  }

  if (parsedMin !== null && parsedMax !== null && !Number.isNaN(parsedMin) && !Number.isNaN(parsedMax)) {
    if (parsedMin > parsedMax) {
      errors.push('minPrice cannot exceed maxPrice');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
