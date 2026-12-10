import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client.js';
import { formatCurrency, formatDateTime } from '../utils/format.js';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/bookings/me');
      setBookings(res.data.bookings || []);
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setError('');
    setBanner('');
    try {
      await apiRequest(`/bookings/${bookingId}/cancel`, { method: 'POST' });
      setBanner('Booking cancelled and seats restored.');
      await fetchBookings();
    } catch (err) {
      setError(err.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Review your confirmed and cancelled ticket reservations.
        </p>
      </div>

      {banner && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {banner}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-16 text-center">
          <p className="text-base font-medium text-slate-300">You have no bookings yet.</p>
          <p className="mt-1 text-sm text-slate-500">Browse upcoming events to reserve your seats.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const eventStarted = b.event?.dateTime
              ? new Date(b.event.dateTime).getTime() <= Date.now()
              : true;
            const canCancel = b.status === 'CONFIRMED' && !eventStarted;

            return (
              <article
                key={b.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-white">
                      {b.event?.name || 'Event'}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-700/50 text-slate-400 border border-slate-600/40'
                      }`}
                    >
                      {b.status}
                    </span>
                    {b.event?.isArchived && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                        Archived Event
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-400">{b.event?.venue}</p>
                  <p className="text-xs text-indigo-300">
                    Event Date: {formatDateTime(b.event?.dateTime)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Booked On: {formatDateTime(b.bookingDate)}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <div className="text-left sm:text-right">
                    <p className="text-sm text-slate-300">
                      <span className="font-semibold text-white">{b.tickets}</span> ticket(s)
                    </p>
                    <p className="text-lg font-bold text-white">{formatCurrency(b.totalPrice)}</p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === b.id}
                      onClick={() => handleCancel(b.id)}
                      className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 transition"
                    >
                      {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
