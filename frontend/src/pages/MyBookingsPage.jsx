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

  const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const cancelledCount = bookings.filter((b) => b.status === 'CANCELLED').length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200/80 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review your confirmed and cancelled ticket reservations.
          </p>
        </div>
        {!loading && bookings.length > 0 && (
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
              {confirmedCount} Confirmed
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600">
              {cancelledCount} Cancelled
            </span>
          </div>
        )}
      </div>

      {banner && (
        <div role="status" className="animate-banner-enter rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {banner}
        </div>
      )}

      {error && (
        <div role="alert" className="animate-banner-enter rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-base font-medium text-slate-700">You have no bookings yet.</p>
          <p className="mt-1 text-sm text-slate-500">Browse upcoming events to reserve your seats.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b, idx) => {
            const eventStarted = b.event?.dateTime
              ? new Date(b.event.dateTime).getTime() <= Date.now()
              : true;
            const canCancel = b.status === 'CONFIRMED' && !eventStarted;

            return (
              <article
                key={b.id}
                style={{ animationDelay: `${Math.min(idx * 60, 360)}ms` }}
                className="animate-card-enter flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400/80 hover:shadow-md sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {b.event?.name || 'Event'}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide border ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {b.status}
                    </span>
                    {b.event?.isArchived && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                        Archived Event
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500">{b.event?.venue}</p>
                  <p className="text-xs font-medium text-slate-700">
                    Event Date: {formatDateTime(b.event?.dateTime)}
                  </p>
                  <p className="text-xs text-slate-400">
                    Booked On: {formatDateTime(b.bookingDate)}
                  </p>
                </div>

                <div className="flex flex-col items-stretch gap-3 sm:items-end">
                  <div className="text-left sm:text-right">
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-slate-900">{b.tickets}</span> ticket(s)
                    </p>
                    <p className="text-lg font-bold text-slate-900">{formatCurrency(b.totalPrice)}</p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === b.id}
                      onClick={() => handleCancel(b.id)}
                      className="w-full sm:w-auto rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 active:scale-95 disabled:opacity-50 transition-all duration-150"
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
