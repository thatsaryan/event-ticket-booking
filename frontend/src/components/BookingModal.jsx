import { useState, useEffect } from 'react';
import { Modal } from './Modal.jsx';
import { apiRequest } from '../api/client.js';
import { formatCurrency, formatDateTime } from '../utils/format.js';

function getTicketValidationError(rawValue, availableSeats) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return 'Please enter the number of tickets.';
  }
  const num = Number(rawValue);
  if (Number.isNaN(num)) {
    return 'Please enter a valid number of tickets.';
  }
  if (!Number.isInteger(num)) {
    return 'Ticket quantity must be a whole number.';
  }
  if (num < 1) {
    return 'Please enter at least 1 ticket.';
  }
  if (num > availableSeats) {
    return `Only ${availableSeats} seat(s) available. You cannot book ${num} tickets.`;
  }
  return '';
}

export function BookingModal({ event, isOpen, onClose, onBooked }) {
  const [tickets, setTickets] = useState('1');
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTickets('1');
      setServerError('');
      setTouched(false);
    }
  }, [isOpen, event]);

  if (!event) return null;

  const validationError = getTicketValidationError(tickets, event.availableSeats);
  const numericTickets = Number(tickets);
  const isValidQty = !validationError;
  const totalPrice = isValidQty ? numericTickets * event.ticketPrice : 0;

  const displayedError = serverError || (touched ? validationError : '');

  const handleChange = (e) => {
    setTickets(e.target.value);
    setTouched(true);
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (validationError) {
      return;
    }

    setLoading(true);
    setServerError('');
    try {
      const res = await apiRequest(`/events/${event.id}/book`, {
        method: 'POST',
        body: { tickets: numericTickets },
      });
      onBooked(res.data.booking);
      onClose();
    } catch (err) {
      setServerError(err.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Ticket Booking">
      <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="font-semibold text-slate-900">{event.name}</p>
        <p className="text-xs text-slate-500 mt-1">{event.venue}</p>
        <p className="text-xs font-medium text-slate-700 mt-1">{formatDateTime(event.dateTime)}</p>
        <div className="mt-3 flex justify-between border-t border-slate-200/80 pt-2.5 text-xs text-slate-600">
          <span>Unit Price: {formatCurrency(event.ticketPrice)}</span>
          <span>Available: {event.availableSeats} seats</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="ticket-qty" className="block text-sm font-medium text-slate-700 mb-1.5">
            Number of Tickets
          </label>
          <input
            id="ticket-qty"
            type="number"
            min={1}
            max={event.availableSeats}
            step={1}
            value={tickets}
            onChange={handleChange}
            aria-invalid={Boolean(displayedError)}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-slate-900 focus:outline-none transition ${
              displayedError
                ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15'
                : 'border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10'
            }`}
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <span className="text-sm font-medium text-slate-600">Total Price</span>
          <span className="text-lg font-bold text-slate-900">{formatCurrency(totalPrice)}</span>
        </div>

        {displayedError && (
          <div
            role="alert"
            className="animate-banner-enter rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
          >
            {displayedError}
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 active:scale-[0.97] transition-all duration-150"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-shine flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 active:scale-[0.97] disabled:opacity-50 transition-all duration-150"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
