export function validateBookTicketsInput({ tickets } = {}) {
  const errors = [];
  if (!Number.isInteger(tickets) || tickets < 1) {
    errors.push('Tickets must be a whole number of at least 1');
  }
  return {
    valid: errors.length === 0,
    errors,
  };
}

export function calculateBookingTotalPrice(unitPrice, tickets) {
  return Number((Number(unitPrice) * tickets).toFixed(2));
}

export function canCancelBooking({ status, eventDateTime }) {
  if (status === 'CANCELLED') {
    return { allowed: false, reason: 'ALREADY_CANCELLED' };
  }
  if (new Date(eventDateTime).getTime() <= Date.now()) {
    return { allowed: false, reason: 'EVENT_STARTED' };
  }
  return { allowed: true };
}
